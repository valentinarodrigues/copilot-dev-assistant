import { getPrSummary } from "./get-pr-summary.js";
import { generateCommitMessage } from "./generate-commit-message.js";
import { explainError } from "./explain-error.js";
import { checkDependencies } from "./check-dependencies.js";

export const skills = [
  {
    definition: {
      type: "function",
      function: {
        name: "get_pr_summary",
        description:
          "Fetch a GitHub pull request and return a structured summary: what changed, files touched, and a suggested review focus.",
        parameters: {
          type: "object",
          properties: {
            owner:  { type: "string", description: "Repo owner (org or user)" },
            repo:   { type: "string", description: "Repository name" },
            pr_number: { type: "number", description: "Pull request number" },
          },
          required: ["owner", "repo", "pr_number"],
        },
      },
    },
    handler: getPrSummary,
  },
  {
    definition: {
      type: "function",
      function: {
        name: "generate_commit_message",
        description:
          "Given a plain-text diff or description of changes, generate a Conventional Commits–formatted commit message.",
        parameters: {
          type: "object",
          properties: {
            diff_or_description: {
              type: "string",
              description: "Raw git diff output or a prose description of the changes",
            },
            scope: {
              type: "string",
              description: "Optional commit scope (e.g. auth, api, ui)",
            },
          },
          required: ["diff_or_description"],
        },
      },
    },
    handler: generateCommitMessage,
  },
  {
    definition: {
      type: "function",
      function: {
        name: "explain_error",
        description:
          "Explain a runtime or build error in plain English: root cause, why it happens, and concrete fix steps.",
        parameters: {
          type: "object",
          properties: {
            error_text: {
              type: "string",
              description: "The full error message or stack trace",
            },
            language: {
              type: "string",
              description: "Programming language or runtime (e.g. TypeScript, Python, Rust)",
            },
          },
          required: ["error_text"],
        },
      },
    },
    handler: explainError,
  },
  {
    definition: {
      type: "function",
      function: {
        name: "check_dependencies",
        description:
          "Check a package.json (provided as JSON text) for outdated or vulnerable packages and report findings.",
        parameters: {
          type: "object",
          properties: {
            package_json: {
              type: "string",
              description: "Contents of package.json as a JSON string",
            },
          },
          required: ["package_json"],
        },
      },
    },
    handler: checkDependencies,
  },
];

export const getSkillDefinitions = () => skills.map((s) => s.definition);
export const findHandler = (name) =>
  skills.find((s) => s.definition.function.name === name)?.handler;
