import { spawn } from "child_process";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import os from "os";
import { sessions } from "./session-create";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { language, code, sessionId } = req.body;
  const runId = uuidv4();
  const tmpFile = path.join(os.tmpdir(), `${runId}.${language === "python" ? "py" : "js"}`);
  fs.writeFileSync(tmpFile, code);

  let cmd, args;
  if (language === "python") {
    cmd = "python3";
    args = [tmpFile];
  } else {
    cmd = "node";
    args = [tmpFile];
  }

  const start = Date.now();
  const child = spawn(cmd, args);
  let stdout = "";
  let stderr = "";
  const TIMEOUT_MS = 3000;
  const timeout = setTimeout(() => child.kill("SIGKILL"), TIMEOUT_MS);

  child.stdout.on("data", (d) => (stdout += d.toString()));
  child.stderr.on("data", (d) => (stderr += d.toString()));

  child.on("close", (codeExit) => {
    clearTimeout(timeout);
    const duration = Date.now() - start;
    res.json({ stdout, stderr, durationMs: duration, exitCode: codeExit });

    if (sessionId && sessions[sessionId]) {
      sessions[sessionId].events.push({
        ts: Date.now(),
        type: "run",
        stdout,
        stderr,
        durationMs: duration,
      });
    }
    fs.unlinkSync(tmpFile);
  });
}
