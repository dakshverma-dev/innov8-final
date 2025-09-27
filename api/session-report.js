import { sessions } from "./session-create";

export default function handler(req, res) {
  const { id } = req.query;
  const s = sessions[id];
  if (!s) return res.status(404).json({ error: "not found" });

  const runs = s.events.filter((e) => e.type === "run");
  const hintCount = s.events.filter((e) => e.type === "hint").length;
  const totalTime =
    s.events.length > 0 ? s.events[s.events.length - 1].ts - s.createdAt : 0;

  const report = {
    sessionId: id,
    totalEvents: s.events.length,
    runs: runs.length,
    hintCount,
    totalTimeMs: totalTime,
    raw: s,
  };
  res.json(report);
}
