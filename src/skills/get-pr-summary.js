import { Octokit } from "@octokit/rest";

export async function getPrSummary({ owner, repo, pr_number }) {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

  const [{ data: pr }, { data: files }] = await Promise.all([
    octokit.pulls.get({ owner, repo, pull_number: pr_number }),
    octokit.pulls.listFiles({ owner, repo, pull_number: pr_number }),
  ]);

  const fileLines = files
    .map((f) => `  - ${f.filename} (+${f.additions} -${f.deletions}) [${f.status}]`)
    .join("\n");

  const bigFiles = files
    .filter((f) => f.changes > 100)
    .map((f) => f.filename);

  return [
    `## PR #${pr_number}: ${pr.title}`,
    `**Author:** ${pr.user.login}  |  **Base:** \`${pr.base.ref}\` ← \`${pr.head.ref}\``,
    `**Status:** ${pr.state}  |  **Mergeable:** ${pr.mergeable ?? "unknown"}`,
    "",
    `### Description`,
    pr.body?.trim() || "_No description provided._",
    "",
    `### Files changed (${files.length})`,
    fileLines,
    "",
    bigFiles.length
      ? `### Review focus ⚠️\nThese files have >100 line changes — review carefully:\n${bigFiles.map((f) => `  - ${f}`).join("\n")}`
      : "### Review focus\nAll diffs are reasonably sized.",
  ].join("\n");
}
