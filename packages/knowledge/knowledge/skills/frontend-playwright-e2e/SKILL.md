---
name: frontend-playwright-e2e
description: >
  How to write Playwright E2E tests: fixtures, isolation, accessible locators,
  cleanup. Use when authoring or reviewing E2E. For launching tests use
  frontend-run-e2e. Ports and fixture names are in frontend-overlay.
---

# Playwright E2E (portable)

Default to Vitest. Use E2E for cross-route journeys, real layout, or full-page
axe. Read overlay for fixture path, commands, and base URL.

## Conventions

- Import `test` / `expect` from the **project fixture**, not `@playwright/test`
  (unless overlay says otherwise)
- Prefer a fixture that is already logged in / at app shell (`{ app }` pattern)
- Locators: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` >
  `getByTestId`
- Unique data: `buildUniqueName(prefix)` or equivalent — never collide on shared DBs
- Create every resource the test needs; delete in `try/finally`
- `test.skip` only when data **cannot** be created programmatically
- No `waitForTimeout`. No `dispatchEvent` to fake UI. No locator `.first()` as
  a substitute for a unique role/name
- Web-first assertions (`toBeVisible`, `toHaveURL`)

## Isolation

```ts
test('user creates an item', async ({ app }) => {
  const name = buildUniqueName('e2e')
  try {
    await app.goto('/items')
    await app.getByRole('button', { name: 'Create item' }).click()
    await app.getByRole('textbox', { name: 'Name' }).fill(name)
    await app.getByRole('button', { name: 'Save' }).click()
    await expect(app.getByRole('row', { name: new RegExp(name) })).toBeVisible()
  } finally {
    await deleteItemByName(name) // overlay helper
  }
})
```

## Dual mode (if the app has a mock API)

| Mode                                   | When                                    |
| -------------------------------------- | --------------------------------------- |
| Mock API + UI via Playwright webServer | Local default, visual regression        |
| Real backend                           | CI; skip tests that need mock-only seed |

Cleanup is mandatory against a real DB.

## Optional `@pr-check` tags

Tag canary journeys for a fast PR subset. Full suite still runs on main. Do not
assume CI uses the tag — read overlay.

## Axe

Reuse the same accessible selectors. Overlay lists which routes run
`@axe-core/playwright` (WCAG 2A/2AA + 2.1 A/AA is a reasonable default).

## Visual regression

If the app has a page registry: new routes get an entry + baseline. Do not block
PRs on full-page screenshots (on-demand + weekly backstop). See overlay.
