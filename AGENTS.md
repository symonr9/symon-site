# Symon Ramos workspace instructions

- Start with [CONTEXT.md](CONTEXT.md) for the project brief and decisions. For planning work, also read [brainstorming/CONTEXT.md](brainstorming/CONTEXT.md) and the relevant topic note.
- Work locally through the first implementation review. Use the product map to record proposed work and update the context when the owner makes a decision. Follow the owner's latest direction on implementation, integrations, and publishing.
- When implementation begins, use Next.js and check the documentation for the installed version before making framework-specific choices. Prefer readable, accessible pages and keep core navigation, project details, and résumé access independent of motion.
- Use approved public assets and copy. Keep secrets, unpublished employer material, and private originals outside the site and repository. Clear public material with the owner.
- Use the shared commands in [runner setup and verification](tooling/infrastructure.md). Keep guardrail checks scoped to the changed files and verify editing environments before authorizing write access.
- When adding a first-party directory for source, content, assets, or planning, put a `CLAUDE.md` there. Keep shared scoped instructions in a same-directory `AGENTS.md` when the directory needs its own rules and import it from `CLAUDE.md`. Point agents at a local `CONTEXT.md` where they need additional background. Apply this convention to maintained project directories and treat generated output, dependency directories, Git internals, and third-party skill folders as tooling.
