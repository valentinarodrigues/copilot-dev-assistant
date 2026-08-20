# copilot-dev-assistant

A **GitHub Copilot Extension** for developer workflows. Type `@dev-assistant` in Copilot Chat to get:

- PR summaries with review focus areas
- Conventional Commits–formatted commit messages from a diff
- Plain-English error explanations with fix steps
- Dependency vulnerability audits from `package.json`

## Architecture

```
User: @dev-assistant review PR #42 in my-org/my-repo
         │
         ▼
GitHub Copilot Platform  ──POST /agent──▶  Express Server
                                                │
                                                ▼
                                          Orchestrator  (agentic loop)
                                          ┌──────────────────────────┐
                                          │ 1. model sees message    │
                                          │    + 4 skill definitions │
                                          │ 2. model calls           │
                                          │    get_pr_summary(42)    │
                                          │ 3. skill fetches GitHub  │
                                          │    API via Octokit       │
                                          │ 4. result fed back →     │
                                          │    model writes review   │
                                          │ 5. stream to user        │
                                          └──────────────────────────┘
```

## Skills

| `@dev-assistant` prompt | Skill invoked | What it does |
|---|---|---|
| "review PR #42 in org/repo" | `get_pr_summary` | Fetches PR via GitHub API, lists changed files, flags large diffs |
| "write a commit message for this diff: ..." | `generate_commit_message` | Returns a Conventional Commits message |
| "explain this error: ..." | `explain_error` | Root cause + fix steps in plain English |
| "audit my package.json: ..." | `check_dependencies` | Flags known CVEs and pinned versions |

## Orchestration — chained example

```
@dev-assistant review PR #99 in acme/backend, then audit its package.json
```

The model automatically chains:
```
1. get_pr_summary(owner="acme", repo="backend", pr_number=99)
   → returns PR details + file list

2. check_dependencies(package_json="...extracted from PR context...")
   → returns vulnerability report

3. model synthesises both results → single streamed response
```

No extra user input needed between steps.

## Local dev

```bash
npm install
cp .env.example .env        # add GITHUB_TOKEN
npm run dev

# expose to GitHub:
npx ngrok http 3000
# set agent_url in your GitHub App settings to the ngrok HTTPS URL
```

## Registering as a Copilot Extension

1. Create a GitHub App (Settings → Developer settings → GitHub Apps)
2. Enable **Copilot Extension**, set **Agent URL**
3. Grant `repo` and `read:user` permissions
4. Install on your org/account
5. Open Copilot Chat → type `@dev-assistant`

## Publishing to GitHub Marketplace

1. Complete GitHub's [Copilot Extension verification](https://docs.github.com/en/copilot/building-copilot-extensions/about-building-copilot-extensions)
2. Add marketplace metadata to `.github/copilot-extension.yml`
3. Submit via your GitHub App's Marketplace listing page
