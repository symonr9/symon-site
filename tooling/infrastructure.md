# Runner setup and verification

Codex is the editing runner for Phase 1. The shared policy and commands live in `tooling/`, and its hook settings adapt native events to `agent-hook.mjs`. Claude Code configuration is available for a later evaluation.

| Area | Codex | Claude Code (deferred) |
| --- | --- | --- |
| Context | `AGENTS.md` and nested repo guidance | `CLAUDE.md` imports `AGENTS.md` |
| Execution controls | `.codex/config.toml`, `.codex/hooks.json` | `.claude/settings.json` with a supported shell sandbox |
| Roles | `.codex/agents/` and the separate read-only review launcher | `.claude/agents/` with scoped tools |
| Chrome guidance | `.agents/skills/portfolio-modern-web-guidance/` | `.claude/skills/portfolio-modern-web-guidance/` |

Keep standing instructions in `AGENTS.md`, with scoped instructions beside the relevant files. The `CLAUDE.md` entry points import shared instructions or direct Claude to them. Keep product decisions in `CONTEXT.md` and link specialized notes from there. A fresh coding session can pick up the project's decisions from the checkout.

The pre-tool hook checks supported shell and file operations against the shared policy. The post-tool hook formats files edited with native edit tools and checks design rules. The stop hook runs lint, type checks, and route checks. The read-only Codex review launcher omits type generation at handoff because it writes build files. Use `npm run verify` for the full browser and infrastructure suite.

## Verify the shared infrastructure

Run `npm ci --ignore-scripts`, `npx playwright install chromium`, and `npm run verify`. Git is required. On Windows, the Claude adapter test uses Bash from Git for Windows.

- `npm run test:infra` exercises the registered command strings and hook payloads, reads the role manifests, and launches real formatter and handoff subprocesses against disposable fixtures.
- `npm run test:browser` starts the local production build. It checks core navigation, metadata, internal links and anchors, viewport containment, absent content states, 404 recovery, images, reduced motion, keyboard access without scripts, and automated WCAG checks.
- `npm run guidance -- search "responsive layout"` runs the pinned Chrome package after installation. The site build keeps fonts and previews local.
- `npm run new-case-study -- "Project title"` creates an empty local Markdown draft. Run it with `-- --check project-title` to validate the fields and image before implementing a public page.
- `npm run ship-check` reports affected routes, runs the existing verification suite, and enforces the Lighthouse gate. The PR workflow uses the same command and attaches the audit reports. Codex skills `$portfolio-new-case-study` and `$portfolio-ship-check` call the shared commands.

## Qualify a native editing environment

The shared evals and a native qualification serve different purposes. Before enabling writes, verify that the installed client loads the project settings and invokes the hooks. Use a disposable repo with dummy files to check all three events. Confirm shell and native file access both reject `.env*`, a direct lockfile edit fails, the formatter actually runs after a real edit, and a seeded lint or type error blocks handoff. Verify allowed edits alongside denials. Keep drafts, credentials, and private originals outside the test repo.

- **Codex.** Start a new trusted session and review the project hooks using `/hooks`. Check that the portfolio permission profile is active. A legacy sandbox setting can override the named profile. The shell guard uses a small set of review and project commands. Use `npm run agent:audit` or `npm run agent:copy` from an owner-controlled terminal to launch the respective review with an explicit read-only sandbox and escalation disabled. [Codex hooks](https://learn.chatgpt.com/docs/hooks) · [Codex permissions](https://learn.chatgpt.com/docs/permissions)
- **Claude Code, when needed.** Use WSL2 or another Linux environment with a working Claude shell sandbox and a Claude release that supports `onFailure: block`. The project requires sandbox startup. Test native file permissions as well as Bash. The auditor and copy reviewer receive read tools only. [Claude Code hooks](https://code.claude.com/docs/en/hooks) · [Claude Code sandboxing](https://code.claude.com/docs/en/sandboxing)

Use a manual dependency-maintenance session for approved npm changes. The hook permits npm-managed changes with lifecycle scripts disabled and rejects direct file edits to the lockfile. The access controls and hook settings belong to the person maintaining the editing environment. Record the client, platform, and native results before granting write access.

## Local verification record

- On December 10, 2026, the Codex CLI fixture blocked a dummy environment-file read, a direct lockfile edit, and a deletion. It formatted an allowed stylesheet edit, regenerated the lockfile through npm, and dispatched the UI craft role. A separate native run seeded a check failure and verified that the Stop hook sent the agent back to repair it.
- The native read-only review session could read repository instructions and rejected a stylesheet patch. The launcher selects the sandbox explicitly because a legacy user setting can take precedence over a named profile.
- The Claude adapter passed its subprocess tests. Claude Code 2.1.224 on native Windows refused to start with the required sandbox configuration. Native evaluation is deferred.
