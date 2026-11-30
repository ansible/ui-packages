---
name: frontend-review-pr
description: >
  Review a frontend PR against portable skills plus this repo’s overlay
  checklist. Use when the user asks to review a UI pull request.
user-invocable: true
---

# Review PR

Follow `.claude/skills/frontend-pr-review/SKILL.md`.

Start by:

1. Reading the app `CLAUDE.md` (common-mistakes table) and
   `.claude/skills/frontend-overlay/SKILL.md`
2. Scoping the diff (`git log` / `git diff main...HEAD --stat`) and confirming
   file count with the user
3. Running every step in the PR review skill, including **3a** (overlay
   recurring issues) and **3b** (bypass scan)

Always check, unless overlay marks them N/A:

- Raw `fetch()` / axios outside the allowlist
- Unsafe `as` on API responses
- New UI without `vitest-axe` `toHaveNoViolations()`
- `fireEvent` instead of `userEvent`; `getByTestId` / `querySelector` as the
  first locator
- Raw error/empty markup instead of overlay components
- Manual `useState` forms instead of Zod + react-hook-form
- Edit modals that do not `reset()` when the item opens
- Visible UI without screenshots
- New routes without a page-registry / visual-regression entry (if overlay
  has one)

Return the deliverables from step 10 of `frontend-pr-review`.
