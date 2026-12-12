# Symon Ramos workspace instructions

- Start with [CONTEXT.md](CONTEXT.md) for the project brief and decisions. For planning work, also read [brainstorming/CONTEXT.md](brainstorming/CONTEXT.md) and the relevant topic note.
- Work locally through the first implementation review. Use the product map to record proposed work and update the context when the owner makes a decision. Follow the owner's latest direction on implementation, integrations, and publishing.
- When implementation begins, use Next.js and check the documentation for the installed version before making framework-specific choices. Prefer readable, accessible pages and keep core navigation, project details, and résumé access independent of motion.
- Use approved public assets and copy. Keep secrets, unpublished employer material, and private originals outside the site and repository. Clear public material with the owner.
- Use the shared commands in [runner setup and verification](tooling/infrastructure.md). Keep guardrail checks scoped to the changed files and verify editing environments before authorizing write access.
- When adding a first-party directory for source, content, assets, or planning, put a `CLAUDE.md` there. Keep shared scoped instructions in a same-directory `AGENTS.md` when the directory needs its own rules and import it from `CLAUDE.md`. Point agents at a local `CONTEXT.md` where they need additional background. Apply this convention to maintained project directories and treat generated output, dependency directories, Git internals, and third-party skill folders as tooling.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
