---
name: frontend-coding-standards
description: >
  Portable React + TypeScript + PatternFly coding rules: libraries over custom
  code, forms, tokens, a11y, i18n, React 19. Use when writing or reviewing
  components, hooks, or patterns. Product wrappers live in frontend-overlay.
---

# Coding standards (portable)

Read `.claude/skills/frontend-overlay/SKILL.md` for **this app’s** component
names and API clients. If ESLint already flags a pattern, do not duplicate it
here — one sentence + rule name. Promote new AST-detectable misses (see
`frontend-promotion-loop`). To ingest one reviewer’s GitHub comments, run
`frontend-harvest-reviews`.

## 1. Prefer libraries and platform APIs

| Concern           | Use                                          | Not                                   |
| ----------------- | -------------------------------------------- | ------------------------------------- |
| Server state      | TanStack Query (or the overlay’s SWR/client) | `useEffect` + `useState` + `fetch`    |
| Forms             | react-hook-form + Zod `zodResolver`          | `useState` per field                  |
| Layout / UI       | PatternFly 6 + tokens + CSS modules          | Raw HTML chrome, hardcoded px colors  |
| API               | Typed client from overlay                    | Raw `fetch()` / axios                 |
| Errors            | Overlay error component + retry              | Ad-hoc `<span>Error</span>`           |
| Confirmations     | Overlay confirmation dialog                  | Hand-rolled destructive `Modal`       |
| In-app navigation | Router `<Link>`                              | `<Button onClick={() => navigate()}>` |

Browser first: `URLSearchParams`, `structuredClone`, `AbortController`, `Set.has`
for membership. Check MDN “secure context” before `crypto.randomUUID()`.

## 2. Typed API access

Never cast API JSON with `as`. Use generated/typed clients or a type guard.
Fix the contract when the type is wrong.

## 3. Forms

```ts
const schema = z.object({ name: z.string().min(1, 'Required') })
useForm<FormData>({ resolver: zodResolver(schema, undefined, { mode: 'sync' }) })
```

- Loading: mutation `isPending`, not `formState.isSubmitting`
- Always-mounted edit modal: `reset(...)` in `useEffect` keyed on `[isOpen, item]`
- Cascading field resets belong in `onChange`, not a `useEffect` watching the field

## 4. PatternFly

- Search overlay components, then PatternFly docs, then MCP — never invent props
- PF6 tokens: `var(--pf-t--global--spacer--*)`, `var(--pf-t--global--color--*)`,
  `var(--pf-t--global--icon--size--*)`. Hardcoded `px` only for true layout
  constraints (column widths)
- Text: PF `Content` / `Title` / `HelperText`, not raw `<p>` / `<h1>`–`<h6>` /
  styled `<span>`
- Lists: PF `List` / `ListItem`, not raw `<ul>` / `<ol>`
- `FormSelect` is deprecated in PF6 — use `Select` + `MenuToggle`
- Do not use `Switch isReversed`
- Icons: follow the app's established prefix for custom icons. Empty-state icons
  may use library icons such as `SearchIcon` or `PlusCircleIcon`.

## 5. i18n

Never branch on display strings. Compare API/enum values; map to labels in one
place. User-authored text is shown as typed (no case transforms).

## 6. Discriminators

Use enums or `as const` objects, not magic strings, for type discriminators and
status values.

## 7. Errors

Prefer RFC 9457 Problem Details. Inspect via helpers (`getErrorMessage`,
`isRetryableError`), not `error.detail`. Retryable errors get `onRetry`.
After mutations, invalidate **all** related queries.

## 8. Dialogs and lists

- Overlay confirmation dialog: irreversible actions need warning +
  acknowledgement checkbox; reversible do not. Title ends with `?`. Body states
  what happens — not “Are you sure…”
- Overlay dialog-state hook instead of `useState` pairs for open + item
- Overlay list pagination hook instead of copy-pasted cursor/filter state

## 9. React performance / structure

- `useMemo` context `value` objects (`react/jsx-no-constructed-context-values`)
- Pure helpers at module scope
- CSS modules over inline style objects; inline only for runtime-dynamic values
- No `let` counters inside `.map()` — precompute an index `Map`

## 10. Accessibility (lint cannot catch all of this)

- `aria-label` only on interactive / widget / landmark / img / iframe — not
  `<span>` / `<div>`
- Repeated controls (row checkboxes, kebabs) need **unique** accessible names
- Invalid / not-found: overlay empty-state components, not a bare paragraph
- Routed pages: set `document.title` (React 19: `<title>` in the page)

## 11. React 19 (skip on React 18)

No new `forwardRef`. Prefer `use(Context)`. Prefer `useOptimistic` inside
`startTransition` for simple before/after mutations.

## 12. Hygiene

- No `eslint-disable` in new/modified code — fix the code
- No `// TODO` / `FIXME` / `HACK` — issue + short comment with ticket id
- No section-divider banners; JSDoc on exported props of shared components
- Custom ESLint rules and AST helpers: add one short JSDoc sentence to function
  declarations, methods, and named function values. Use simple technical
  English to explain purpose or behavior, not the steps in the implementation.
  TypeScript already shows parameter and return types, so do not repeat them in
  prose or JSDoc tags. Inline callbacks do not need descriptions. The project
  lint rule checks for descriptions and redundant type tags; reviewers check
  that the wording is clear.
- Conditional hooks: wrapper component that is conditionally rendered
- Zero new ESLint warnings

## 13. Overlay-only (do not invent here)

Permissions, mock API, doc-link helpers, product toast APIs, default-export
exceptions — see `frontend-overlay`.
