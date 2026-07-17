import { vote } from "../../../../lib/pg";
import { getPublisher, CHANNEL } from "../../../../lib/redis";

// POST /api/polls/:id/vote { optionId } — records a vote, then publishes the
// fresh tallies to Redis so every connected WebSocket client updates live.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const pollId = Number(req.query.id);
  const { optionId } = req.body;
  if (!optionId) return res.status(400).json({ error: "optionId required" });

  const results = await vote(pollId, Number(optionId));

  try {
    const pub = await getPublisher();
    await pub.publish(
      CHANNEL,
      JSON.stringify({ type: "results", pollId, results }),
    );
  } catch (e) {
    console.warn("[redis] publish failed:", e.message);
  }

  res.json({ pollId, results });
}
