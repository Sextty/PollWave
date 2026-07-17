import { deletePoll } from "../../../../lib/pg";

// DELETE /api/polls/:id — removes the poll (options and votes cascade).
export default async function handler(req, res) {
  if (req.method !== "DELETE") return res.status(405).end();
  await deletePoll(Number(req.query.id));
  res.json({ deleted: Number(req.query.id) });
}
