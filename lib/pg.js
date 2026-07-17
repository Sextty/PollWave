const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://pollwave:pollwave@localhost:5432/pollwave",
});

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Create schema (retrying while Postgres warms up) and seed a sample poll.
async function initDb(retries = 20) {
  const schema = fs.readFileSync(
    path.join(__dirname, "..", "db", "schema.sql"),
    "utf8",
  );
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query(schema);
      await seedIfEmpty();
      return;
    } catch (e) {
      if (i === retries - 1) throw e;
      console.log(`[pg] not ready (${e.code || e.message}); retrying…`);
      await sleep(3000);
    }
  }
}

async function seedIfEmpty() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM polls");
  if (rows[0].n > 0) return;

  const samples = [
    ["What should we build next?", ["Mobile app", "Public API", "Dark mode", "Integrations"]],
    ["Best language for backends?", ["TypeScript", "Go", "Python", "Rust"]],
  ];
  for (const [question, options] of samples) {
    const poll = await pool.query(
      "INSERT INTO polls(question) VALUES($1) RETURNING id",
      [question],
    );
    for (const text of options) {
      await pool.query("INSERT INTO options(poll_id, text) VALUES($1, $2)", [
        poll.rows[0].id,
        text,
      ]);
    }
  }
  console.log("[pg] seeded sample polls");
}

async function tallies(pollId) {
  const { rows } = await pool.query(
    `SELECT o.id, o.text, COUNT(v.id)::int AS votes
       FROM options o
       LEFT JOIN votes v ON v.option_id = o.id
      WHERE o.poll_id = $1
      GROUP BY o.id, o.text
      ORDER BY o.id`,
    [pollId],
  );
  return rows;
}

async function listPolls() {
  const { rows: polls } = await pool.query(
    "SELECT id, question FROM polls ORDER BY id DESC",
  );
  return Promise.all(
    polls.map(async (p) => ({ ...p, results: await tallies(p.id) })),
  );
}

async function createPoll(question, options) {
  const poll = await pool.query(
    "INSERT INTO polls(question) VALUES($1) RETURNING id",
    [question],
  );
  const id = poll.rows[0].id;
  for (const text of options) {
    await pool.query("INSERT INTO options(poll_id, text) VALUES($1, $2)", [id, text]);
  }
  return { id, question, results: await tallies(id) };
}

async function vote(pollId, optionId) {
  await pool.query("INSERT INTO votes(option_id) VALUES($1)", [optionId]);
  return tallies(pollId);
}

async function deletePoll(pollId) {
  await pool.query("DELETE FROM polls WHERE id = $1", [pollId]);
}

module.exports = { pool, initDb, tallies, listPolls, createPoll, vote, deletePoll };
