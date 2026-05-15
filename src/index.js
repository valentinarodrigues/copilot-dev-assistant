import express from "express";
import { agentHandler } from "./agent.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.post("/agent", agentHandler);
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`copilot-dev-assistant listening on :${PORT}`);
});
