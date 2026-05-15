/**
 * Orchestrator — agentic skill-execution loop.
 *
 * Identical pattern to the task-manager demo but with a developer-focused
 * system prompt that primes the model to think like a senior engineer.
 */

import { findHandler, getSkillDefinitions } from "../skills/index.js";

const COPILOT_API = "https://api.githubcopilot.com/chat/completions";

const SYSTEM_PROMPT = `You are a senior software engineer assistant integrated into GitHub Copilot Chat.
You help developers with PR reviews, commit messages, error diagnosis, and dependency audits.
When you need data (a PR, a diff, an error), call the appropriate skill first — never guess.
Be direct, technical, and actionable. Prefer bullet points and code blocks over prose.`;

export async function orchestrate({ messages, token, streamWriter }) {
  const tools = getSkillDefinitions();
  let history = [{ role: "system", content: SYSTEM_PROMPT }, ...messages];

  while (true) {
    const response = await fetch(COPILOT_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: "gpt-4o", messages: history, tools, stream: true }),
    });

    if (!response.ok) {
      throw new Error(`Copilot API ${response.status}: ${await response.text()}`);
    }

    const { text, toolCalls } = await collectStream(response.body);

    if (toolCalls.length === 0) {
      streamWriter(text);
      return;
    }

    const toolResults = await executeSkills(toolCalls);

    history = [
      ...history,
      { role: "assistant", content: text || null, tool_calls: toolCalls },
      ...toolResults,
    ];
  }
}

async function collectStream(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  const toolCalls = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split("\n")) {
      if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
      try {
        const delta = JSON.parse(line.slice(6)).choices?.[0]?.delta;
        if (!delta) continue;
        if (delta.content) text += delta.content;
        if (delta.tool_calls) mergeDeltas(toolCalls, delta.tool_calls);
      } catch { /* ignore malformed lines */ }
    }
  }
  return { text, toolCalls };
}

function mergeDeltas(acc, deltas) {
  for (const d of deltas) {
    if (!acc[d.index]) acc[d.index] = { id: d.id, type: "function", function: { name: "", arguments: "" } };
    if (d.function?.name)      acc[d.index].function.name      += d.function.name;
    if (d.function?.arguments) acc[d.index].function.arguments += d.function.arguments;
  }
}

async function executeSkills(toolCalls) {
  return Promise.all(
    toolCalls.map(async (call) => {
      const handler = findHandler(call.function.name);
      let content;
      try {
        content = handler
          ? await handler(JSON.parse(call.function.arguments || "{}"))
          : `Error: unknown skill "${call.function.name}"`;
      } catch (err) {
        content = `Error in ${call.function.name}: ${err.message}`;
      }
      return { role: "tool", tool_call_id: call.id, content };
    })
  );
}
