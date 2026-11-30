---
name: frontend-pr-review
description: >
  PR and self-review workflow for React + TypeScript + PatternFly apps: scope
  the diff, load overlay + portable skills, bypass scan, lint-cannot-catch
  table. Use before committing or when reviewing a frontend PR. Product
  checklists live in frontend-overlay / CLAUDE.md — not here.
---

# Pull request review (portable)

Two uses: self-review before commit, and reviewing someone else’s PR.

ESLint-enforced items are omitted. ESLint is the source of truth. This skill
covers process, bypasses, and patterns lint cannot see. Product wrapper names
and the recurring-issues table live in `frontend-overlay` and the app’s
CLAUDE checklist.

## 1. Identify scope

```bash
git log main..HEAD --oneline
git diff main...HEAD --stat
```

Use the merge-base range (`main...HEAD`) so merged history is not reviewed as
new work. For a single-commit PR, `git show <hash> --stat` is safer.

Confirm with the user: “This PR contains X commit(s) changing Y files. Does
that match what you expect?” If GitHub’s file count disagrees, the branch is
stale or the range is wrong — stop and fix the range.

## 2. Load context

Read, in order:

1. App `CLAUDE.md` / `frontend/CLAUDE.md` (trigger table + common mistakes)
2. `.claude/skills/frontend-overlay/SKILL.md`
3. `.claude/skills/frontend-coding-standards/SKILL.md`
4. `.claude/skills/frontend-testing-guidelines/SKILL.md` if tests changed
5. `.claude/skills/frontend-patternfly-ux/SKILL.md` if visible UI changed
6. `.claude/skills/frontend-playwright-e2e/SKILL.md` if E2E changed
7. `.claude/skills/frontend-library-references/SKILL.md` for libraries touched

Do not load every skill when the diff is CSS-only or docs-only.

## 3. Guidelines (portable)

- Match existing patterns in the same package; do not invent a parallel stack
- Accessibility on any UI or test change: keyboard, names/roles, focus, axe
- Overlay wrappers for page chrome, empty/error, confirmations, API clients
- No `any` on API data; no unsafe `as` on responses — fix the contract
- Tests: behavior, `userEvent`, query order, `toHaveNoViolations()` on new UI
- Zero new ESLint warnings; no `eslint-disable` in new/modified lines

### 3a. Recurring issues (mandatory)

Run the overlay / CLAUDE “common PR mistakes” table. Those rows are the
product-specific remainder after ESLint. Typical lint-cannot-catch items:

| Search for                                             | Why lint is weak                            |
| ------------------------------------------------------ | ------------------------------------------- |
| `as` on API responses                                  | Needs contract judgment                     |
| New component without `toHaveNoViolations()`           | Needs “is this a new UI surface?”           |
| Raw error / empty markup instead of overlay components | Wrapper names are product-specific          |
| `useState` per form field                              | Prefer Zod + react-hook-form                |
| Edit modal without `reset()` on `[isOpen, item]`       | Behavioral                                  |
| New route without page-registry / VR entry             | Overlay convention                          |
| Title Case in alerts                                   | Copy, not AST                               |
| New `use*.ts` without `use*.test.ts(x)`                | File-set convention                         |
| Query invalidation missing related keys                | Semantic                                    |
| `<Button onClick={() => navigate()}>`                  | Prefer router `<Link>`                      |
| Duplicate accessible names on repeated row controls    | List context                                |
| Hardcoded colors in CSS modules                        | Promote to Stylelint if you can             |
| New `forwardRef` / `useContext`                        | React 19 only — skip if overlay is React 18 |

If a row is already an ESLint **error** in this repo, delete it from the
overlay table (see `frontend-promotion-loop`). Do not grep for it here.

### 3b. Bypass scan (blocking)

Scan **added** lines only:

```bash
git diff main...HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' \
  | grep '^+' | grep -v '^+++' \
  | grep -iE 'eslint-disable|@ts-ignore|@ts-expect-error|TODO|FIXME|HACK|XXX|enabled:\s*false'
```

| Pattern                                  | Why it blocks           | Instead                                                     |
| ---------------------------------------- | ----------------------- | ----------------------------------------------------------- |
| `eslint-disable`                         | Hides a real rule       | Fix the code. Reviewer (not author) may allow a suppression |
| `@ts-ignore` / `@ts-expect-error`        | Hides a type bug        | Guard, fix the type, or fix the contract                    |
| `TODO` / `FIXME` / `HACK` / `XXX`        | Invisible backlog       | Issue id in a short comment                                 |
| Axe `enabled: false`                     | Silences a11y           | Fix the component; disable only with an upstream PF issue   |
| `useEffect` + `useState` for server data | Reimplements Query/SWR  | Overlay data library                                        |
| Custom clone / query-string / UUID       | Platform already has it | `structuredClone`, `URLSearchParams`, overlay UUID helper   |

Ignore matches that appear only in diff context (no `+`).

### Also check

| Check                          | How                                                     |
| ------------------------------ | ------------------------------------------------------- |
| UI screenshots                 | Visible UI PRs include loaded / empty / error / success |
| Mock / contract handlers       | Overlay path; N/A if no mock API                        |
| `userEvent` regressions        | Do not replace `userEvent` with `fireEvent`             |
| Nested `it()` inside `it()`    | Unreachable tests                                       |
| Stale comments after renames   | JSDoc, `describe` names, CSS comments                   |
| Shared components have stories | Overlay Storybook convention                            |
| Unrelated VR PNG changes       | Ask why                                                 |
| Gated UI flashing then hiding  | Hide until permission check resolves                    |

### HTML → PatternFly 6

Use PatternFly MCP before raw HTML chrome.

| Native                   | PF6                                                 |
| ------------------------ | --------------------------------------------------- |
| `<button>`               | `Button` (`variant="plain"` + `icon` for icon-only) |
| `<p>` / `<small>`        | `Content` + `ContentVariants`                       |
| `<ul>` / `<ol>` / `<li>` | `List` / `ListItem`                                 |
| `<h1>`–`<h6>`            | `Title` or `Content` heading variants               |

Keep native: `<span>`, `<code>`, layout `<div>`, `<strong>`, `<em>`.

## 4. Re-invented patterns

Ask: does this already exist in overlay wrappers, PatternFly, or the platform
API? Prefer typed clients, overlay error/empty/confirm, TanStack Query (or
overlay SWR), `URLSearchParams`, `structuredClone`, `AbortController`.

## 5. Simpler alternatives

If the PR is a custom state machine for something the library already does,
say so with a pointer — not a rewrite unless the user asked.

## 6. Tests

- Critical logic has tests; names describe the assertion
- Unit (jsdom) by default; E2E only for cross-route / real layout / full axe
- Missing tests listed in the review, not silently skipped

## 7. Explain the change

Short markdown: what, why, tradeoffs, follow-ups. Diagrams only if they help.

## 8. Validation commands

Run overlay `check` + tests (often `npm run check` and `npm test`). Then the
human confirms browser, keyboard, and console.

## 9. Self-review gates (before commit)

- Overlay + coding-standards + testing skills followed
- React 19 bullets only if overlay says React 19
- `npm run check` (or equivalent) green
- New UI: axe + keyboard; screenshots of key states
- Zero new suppressions (`eslint-disable`, `@ts-*`, `TODO`)
- New routes: overlay VR / page-registry if that section is not N/A

High-risk UI (new pages, auth): run `/frontend-review-pr` in a **fresh** chat.

## 10. Deliverables

1. Structured review
2. Issues to fix (blocking vs nits)
3. Simplification notes
4. Test gaps
5. Optional PR-description draft
