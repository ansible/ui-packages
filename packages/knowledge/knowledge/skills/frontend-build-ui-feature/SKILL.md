---
name: frontend-build-ui-feature
description: >
  Walk through building a UI feature: requirements, plan, implement, unit
  tests, optional E2E, browser check, review. Use when the user asks to build
  a page, form, or flow. Always Read testing + overlay + PF UX before coding.
user-invocable: true
---

# Build a UI feature

Ask questions, wait for answers, then implement. Do not invent PatternFly or
wrapper props — MCP + overlay.

**Before Phase 3**, Read:

- `.claude/skills/frontend-overlay/SKILL.md`
- `.claude/skills/frontend-coding-standards/SKILL.md`
- `.claude/skills/frontend-patternfly-ux/SKILL.md`
- `.claude/skills/frontend-testing-guidelines/SKILL.md`
- `.claude/skills/frontend-library-references/SKILL.md` (fetch `llms.txt` for
  libraries you will touch)

Unit tests are always in scope. E2E is optional (Phase 1 question).

## Phase 1: Understand what to build

Ask one at a time:

1. **What are we building?** Issue key or description + acceptance criteria.
2. **What should it look like?** Mockup (save for Phase 5) or a layout in words.
3. **Where does the data come from?** Endpoint, fields, and the **overlay**
   typed client. Search the overlay client path — do not guess a filename.
4. **What should it do?** Actions, success/failure, states: loaded, empty, no
   filter results, error with retry.
5. **Do you want E2E tests?** If yes, Phase 4. Unit tests are not optional.

## Phase 2: Plan

1. Find the closest existing page/component. Copy that structure.
2. Short plan: files, PF components, each state, overlay wrappers.
3. If overlay has a page registry / visual regression list, include an entry
   for every new route.
4. Show the plan. Do not write code until the user says go.

## Phase 3: Build

- PatternFly 6 + tokens; overlay page/header/panel/empty/error/confirm
- Typed client from overlay — no raw `fetch()` unless allowlisted
- Forms: Zod + react-hook-form; mutation `isPending` for loading
- States: loaded, no data, no filter results, error + retry
- Tests beside the code: happy path, empty, error, at least one
  `toHaveNoViolations()`. `userEvent.setup()`, `getByRole` / `getByLabelText`
- Permissions: overlay hooks; hide gated chrome until the check resolves

Then check UX: right PF variant, tokens not px, mockup match if one was given.

## Phase 4: E2E (only if requested)

Read `.claude/skills/frontend-playwright-e2e/SKILL.md`. Main flows from Phase 1.
`try/finally` cleanup. Same accessible locators as unit tests.

## Phase 5: Browser

Dev server if needed. Screenshot loaded / empty / no-results / error / success.
Keyboard tab order. Console clean. Side-by-side with the Phase 1 mockup.

| State              | What to look for                             |
| ------------------ | -------------------------------------------- |
| Loaded             | Matches mockup / plan                        |
| Empty (no data)    | `No [resources] yet` + create CTA if allowed |
| Empty (no results) | `No results found` + clear filters           |
| Error              | Message + working Retry                      |
| Success            | Overlay toast / alert                        |

## Phase 6: Review

Run `/frontend-review-pr`. Fix blocking issues. Summarize files. Remind the
user to attach screenshots. If overlay has VR: new routes need a registry
row and a baseline generated per overlay docs.
