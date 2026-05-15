import { verifyAndParseRequest, createTextEvent, createDoneEvent } from "@copilot-extensions/preview-sdk";
import { orchestrate } from "./orchestration/orchestrator.js";

export async function agentHandler(req, res) {
  let payload;
  try {
    const raw = await readBody(req);
    payload = await verifyAndParseRequest(raw, req.headers, {
      token: process.env.GITHUB_TOKEN,
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    await orchestrate({
      messages: payload.messages,
      token: req.headers["x-github-token"],
      streamWriter: (text) => res.write(createTextEvent(text)),
    });
  } catch (err) {
    res.write(createTextEvent(`\n\n**Error:** ${err.message}`));
  } finally {
    res.write(createDoneEvent());
    res.end();
  }
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
