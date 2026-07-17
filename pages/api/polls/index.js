import { listPolls, createPoll } from "../../../lib/pg";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const polls = await listPolls();
    return res.json(polls);
  }
  if (req.method === "POST") {
    const { question, options } = req.body;
    const clean = (options || [])
      .map((o) => String(o).trim())
      .filter(Boolean);
    if (!question?.trim() || clean.length < 2) {
      return res.status(400).json({ error: "question and 2+ options required" });
    }
    const poll = await createPoll(question.trim(), clean);
    return res.status(201).json(poll);
  }
  res.status(405).end();
}
