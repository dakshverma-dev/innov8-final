let sessions = {};

export default function handler(req, res) {
  if (req.method === "POST") {
    const { v4: uuidv4 } = require("uuid");
    const id = uuidv4();
    sessions[id] = { id, events: [], createdAt: Date.now() };
    return res.status(200).json({ sessionId: id });
  }
  res.status(405).json({ error: "Method not allowed" });
}

export { sessions };
