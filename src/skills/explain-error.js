export async function explainError({ error_text, language }) {
  const lang = language ?? "unknown";
  const truncated =
    error_text.length > 3000 ? error_text.slice(0, 3000) + "\n... (truncated)" : error_text;

  return [
    `Explain this ${lang} error to a developer:`,
    "",
    "```",
    truncated,
    "```",
    "",
    "Structure your response as:",
    "1. **Root cause** — one sentence",
    "2. **Why it happens** — brief technical explanation",
    "3. **Fix** — concrete code steps",
    "4. **Prevention** — how to avoid it in future",
  ].join("\n");
}
