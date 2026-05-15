// Known vulnerable package ranges (illustrative — use a real advisory DB in prod)
const KNOWN_VULNERABILITIES = {
  lodash:        { below: "4.17.21", severity: "high",   cve: "CVE-2021-23337" },
  axios:         { below: "1.6.0",   severity: "medium", cve: "CVE-2023-45857" },
  "node-fetch":  { below: "2.6.7",   severity: "high",   cve: "CVE-2022-0235"  },
  minimist:      { below: "1.2.6",   severity: "critical", cve: "CVE-2021-44906" },
};

export async function checkDependencies({ package_json }) {
  let pkg;
  try {
    pkg = JSON.parse(package_json);
  } catch {
    return "Could not parse package.json — ensure it is valid JSON.";
  }

  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  if (!deps || Object.keys(deps).length === 0) {
    return "No dependencies found in package.json.";
  }

  const warnings = [];
  const infos = [];

  for (const [name, versionSpec] of Object.entries(deps)) {
    const advisory = KNOWN_VULNERABILITIES[name];
    if (advisory) {
      warnings.push(
        `⚠️  **${name}** ${versionSpec} — ${advisory.severity.toUpperCase()} severity (${advisory.cve}). Upgrade to >=${advisory.below}`
      );
    }

    // Flag pinned versions (no ^ or ~) as a maintenance note
    if (/^\d/.test(versionSpec)) {
      infos.push(`ℹ️  **${name}** is pinned at \`${versionSpec}\` — consider using \`^${versionSpec}\` for patch updates`);
    }
  }

  const lines = [
    `## Dependency report for \`${pkg.name ?? "project"}\``,
    `Scanned **${Object.keys(deps).length}** packages.`,
    "",
  ];

  if (warnings.length) {
    lines.push("### Security findings", ...warnings, "");
  } else {
    lines.push("### Security\n✅ No known vulnerabilities found in scanned packages.\n");
  }

  if (infos.length) {
    lines.push("### Maintenance notes", ...infos.slice(0, 5));
    if (infos.length > 5) lines.push(`_…and ${infos.length - 5} more pinned packages._`);
  }

  return lines.join("\n");
}
