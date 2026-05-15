// Derives a Conventional Commits message from a diff or description.
// The orchestrator's model does the heavy lifting — this skill just
// formats the prompt and returns a clean message for the model to relay.
export async function generateCommitMessage({ diff_or_description, scope }) {
  // Truncate very large diffs to stay within context limits
  const input =
    diff_or_description.length > 4000
      ? diff_or_description.slice(0, 4000) + "\n... (truncated)"
      : diff_or_description;

  const scopePart = scope ? `(${scope})` : "";

  // Return a structured prompt fragment — the orchestrator's model resolves it
  return [
    `Generate a Conventional Commits message for this change.`,
    `Format: <type>${scopePart}: <short summary>\\n\\n<optional body>`,
    `Types: feat, fix, refactor, docs, test, chore, perf, ci`,
    ``,
    `Change:`,
    "```",
    input,
    "```",
    ``,
    `Return ONLY the commit message, no explanation.`,
  ].join("\n");
}
