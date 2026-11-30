---
name: frontend-testing-guidelines
description: >
  How to write Vitest + Testing Library + vitest-axe tests for React PatternFly
  apps. Use when creating or reviewing unit, component, or accessibility tests.
  For Playwright authoring see frontend-playwright-e2e; for launching E2E see
  frontend-run-e2e.
---

# Testing guidelines (portable)

Test **behavior**, not implementation. Tests must survive refactors.

**Coverage:** match **what CI actually enforces** (read the overlay / `package.json`).
Do not cite a script that does not exist. Recommended floor if you add a gate:
80% statements/branches/functions/lines on **new** files; utilities 90%. Include
`src/**/*.{ts,tsx}` in coverage `include` or untested files vanish from the report.

jsdom is required for `vitest-axe`. happy-dom will silently pass axe.

## AAA

```ts
it('increments counter when button clicked', async () => {
  const user = userEvent.setup()
  render(<Counter initialValue={0} />)
  await user.click(screen.getByRole('button', { name: 'Increment' }))
  expect(screen.getByText('Count: 1')).toBeInTheDocument()
})
```

## jsdom vs E2E

| jsdom `*.test.tsx`                      | Playwright `*.spec.ts`                            |
| --------------------------------------- | ------------------------------------------------- |
| Render, clicks, forms, hooks, utilities | Cross-route journeys, real layout, full a11y scan |
| Default                                 | Only when you need a real browser                 |

Default to jsdom. Need `IntersectionObserver` / canvas / real routing → E2E.

## Query order (mandatory)

1. `getByRole`
2. `getByLabelText`
3. `getByPlaceholderText`
4. `getByText`
5. `getByTestId` last resort — never `querySelector` / `document.getElementById`

- `findBy*` for elements that appear asynchronously (`waitFor(() => getBy*)` is redundant)
- `queryBy*` **only** to assert absence
- `within(container)` for dialogs, footers, selects
- `userEvent.setup()` — not `fireEvent` (exception: `fireEvent.submit` when there is no submit button)

## What to test

| Type      | Focus                                                    |
| --------- | -------------------------------------------------------- |
| Component | Interactions, states (loaded / empty / error), a11y      |
| Hook      | Return values, transitions — dedicated `use*.test.ts(x)` |
| Utility   | Input → output, boundaries (90%+)                        |

Do not test third-party internals, generated files, or private methods.

## Accessibility (three layers)

1. Lint: `jsx-a11y` (recommended org default; strict if the tree is clean)
2. Unit: `vitest-axe` `toHaveNoViolations()` on every new component, including
   open/expanded states. jsdom cannot check contrast or keyboard flow
3. E2E: `@axe-core/playwright` on critical routes (overlay lists them)

Manual: Tab / Shift+Tab / Enter / Space; one screen-reader pass on new flows.

## Patterns

- Page titles: assert the overlay helper if the app sets `<title>`
- Prefer accessible names over test ids
- Test names describe the assertion
- No nested `it()` inside `it()`
- Zero new ESLint warnings in tests (`testing-library/*`, `@vitest`)

## Overlay

Fixture helpers, permission mocks, `expectPageTitle`, and coverage commands
live in `frontend-overlay`.
