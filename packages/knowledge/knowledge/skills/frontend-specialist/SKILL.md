---
name: frontend-specialist
description: >
  Meta-skill for implementing, reviewing, or refactoring React + TypeScript +
  PatternFly UI. Read this first, then load coding-standards, testing,
  library-references, and the product overlay.
---

# Frontend specialist

**Before writing any frontend code**, read:

1. `.claude/skills/frontend-coding-standards/SKILL.md`
2. `.claude/skills/frontend-testing-guidelines/SKILL.md`
3. `.claude/skills/frontend-library-references/SKILL.md` — fetch `llms.txt` for
   libraries you will touch
4. `.claude/skills/frontend-overlay/SKILL.md` — **this app’s** wrappers, clients,
   and paths
5. `.claude/skills/frontend-patternfly-ux/SKILL.md` when the change is visible UI

**Accessibility is mandatory** on every UI task: semantics, names, roles,
keyboard, focus, `jsx-a11y`, vitest-axe. Do not ship UI without an a11y pass.

## Stack floor (this pack)

- PatternFly 6 — layout via Stack / Flex / Grid; no baked-in outer margin on
  reusable components
- TypeScript — inference where it is clear; discriminated unions for variants;
  no `any` on API data
- Vitest + Testing Library — AAA; behavior not implementation; query order
  `getByRole` > `getByLabelText` > `getByPlaceholderText` > `getByText` >
  `getByTestId`
- Every new component: at least one `toHaveNoViolations()` (jsdom, not happy-dom)

### React 19 apps

- `ref` is a prop — do not add `forwardRef`
- Prefer ref callback cleanups over `useRef` + `useEffect` for element lifecycle
- Prefer `use(Context)` over `useContext`
- Prefer `useOptimistic` inside a `startTransition` Action for simple toggles

### React 18 apps

Skip the four bullets above. Keep functional components, hooks, and RHF.

## Pre-submit (portable)

- [ ] No raw `fetch()` / axios unless the overlay allowlists the file
- [ ] No unsafe `as` on API responses — typed client or type guard
- [ ] Errors use the overlay error component, not a raw `<p>Error`
- [ ] Forms: Zod + react-hook-form; loading via mutation `isPending`, not
      `formState.isSubmitting`
- [ ] Edit modals: `reset()` when the item/open state changes
- [ ] Tests: `userEvent.setup()`, accessible queries, axe
- [ ] CSS modules + PF tokens; no new `eslint-disable`; no `TODO` in shipped code
- [ ] UI PRs include screenshots of key states
- [ ] `npm run check` (or overlay equivalent) is green

Product RBAC, mock handlers, and wrapper names live in the overlay only.

## Quality gates

1. Zero TypeScript errors
2. Tests pass; new behavior has tests
3. Zero new ESLint warnings (treat `warn` as `error` for new code)
4. Prettier
5. WCAG 2.1 AA intent (automated + keyboard)
