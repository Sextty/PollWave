const { createClient } = require("redis");

const url = process.env.REDIS_URL || "redis://localhost:6379";
let pub;

// Shared publisher (used by the vote API to fan out tallies).
async function getPublisher() {
  if (!pub) {
    pub = createClient({ url });
    pub.on("error", (e) => console.warn("[redis pub]", e.message));
    await pub.connect();
  }
  return pub;
}

// A fresh subscriber connection (redis requires a dedicated subscriber client).
async function getSubscriber() {
  const sub = createClient({ url });
  sub.on("error", (e) => console.warn("[redis sub]", e.message));
  await sub.connect();
  return sub;
}

module.exports = { getPublisher, getSubscriber, CHANNEL: "poll-updates" };
