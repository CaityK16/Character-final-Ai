<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Saved game version — November 4, 2026

Checkpoint: `a03b5a0eb3209c4d927fb14dcb2ea3aec8746d0d` on `main`, pushed to `origin/main` before this note was added. Use this commit to reference or restore this version of the game.

- Responsive bedroom and kitchen game with directional character artwork and selectable activity choices.
- Room transitions walk Caitlyn to the center, face the camera, and zoom toward her face; entering the next room turns her away and walks her into it.
- Bedroom activities include reading, resting, watering the ivy, and looking outside. Ivy watering lowers the plant to the desk and returns it to the shelf, using the corrected foreground hand artwork.
- Kitchen uses the Figma room artwork and supports stove, sink, and fridge interactions. After cooking, Caitlyn turns to face the camera and eats a toasted sandwich before returning to idle.
- Looking outside in either room displays `public/assets/outside-forest.jpg` for two seconds.
- Little Moments progress resets every five minutes and persists locally with its reset time.
- Main implementation: `app/page.tsx`, `app/globals.css`, and `app/kitchen-artwork.tsx`. Character artwork notes are in `docs/character-activities.md`.
- Validation at this checkpoint: lint, TypeScript checks, and `npx next build --webpack` passed; the cooking-to-eating sequence was visually checked in the browser.

Preserve these behaviors when making further changes unless the user requests otherwise. This note documents a checkpoint; it does not freeze future development.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
