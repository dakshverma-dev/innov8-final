import { sessions } from "./session-create";

export default function handler(req, res) {
  const { id } = req.query;
  if (!sessions[id]) return res.status(404).json({ error: "session not found" });
  const event = { ts: Date.now(), ...req.body };
  sessions[id].events.push(event);
  res.json({ ok: true });
}
