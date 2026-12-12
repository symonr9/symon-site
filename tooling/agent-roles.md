# Portfolio agent roles

| Role | Scope | Expected result |
| --- | --- | --- |
| UI craft engineer | Application layout, design tokens, and responsive behavior. | A small change checked against the design notes and tested on phone, tablet, and desktop. |
| Performance and accessibility auditor | Read-only inspection of changes and browser results. | Findings with a route, evidence, severity, and the check used. |
| Content copy editor | Read-only review of approved portfolio and case-study copy. | Suggested wording with facts and placeholders kept distinct. Symon writes his blog posts. |

The role definitions in `.codex/agents/` and `.claude/agents/` refer back to this page. Use a separate, read-only Codex session for audits and copy reviews. Codex subagents inherit the parent session’s sandbox. In Claude Code the two reviewer profiles receive `Read`, `Glob`, and `Grep`. [Codex subagent permissions](https://learn.chatgpt.com/docs/agent-configuration/subagents#approvals-and-sandbox-controls) · [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)

Use `npm run agent:audit` and `npm run agent:copy` from an owner-controlled terminal with a signed-in Codex CLI. These commands explicitly select the read-only sandbox and enable additional read-only checks in the shared hooks.
