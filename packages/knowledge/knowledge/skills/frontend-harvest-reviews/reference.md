# How to promote a cluster

Read this after the harvest plan is approved. Product checkout, overlay
paths. ESLint 9 flat config.

## Choose the mechanism

| Shape of the miss                                    | Use                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| One AST node / JSX attr / callee name                | `no-restricted-syntax` selector                                           |
| Import path or imported name                         | `no-restricted-imports` (`group` + optional `importNamePattern`)          |
| `obj.prop` (including Playwright `.first` / `.nth`)  | `no-restricted-properties`                                                |
| Needs options, filename allowlist, or a real message | Custom plugin rule + RuleTester                                           |
| File-set convention (new route ↔ registry)           | Cheap script in `npm run check`, not a skill sermon                       |
| CSS module colors                                    | Stylelint (or extend the token rule). JSX-only token lint is a known hole |

Prefer a selector. Custom rules are for when a selector is bypassable
(aliasing `fetch`, nested components, URL prefixes).

### Flat config: arrays replace, they do not merge

A later `files` block that sets `no-restricted-syntax` **drops** earlier
selectors for those files. E2E blocks must **re-list** SPA selectors they
still want, or live in a separate block that only adds E2E-only rules.

Two blocks that set the **same** rule on the same `files` glob: last wins.
Use a different rule name (`@typescript-eslint/no-restricted-imports` vs
`no-restricted-imports`) when you must stack import bans.

## Selector tests

If the product already has a `no-restricted-syntax-selectors` RuleTester
file, add a `describe` there. Pattern:

```js
const noRestrictedSyntax = (await import('eslint/use-at-your-own-risk')).builtinRules.get('no-restricted-syntax')

ruleTester.run('no-restricted-syntax (short name)', noRestrictedSyntax, {
  valid: [{ code: `/* allowed */`, options: [{ selector, message }] }],
  invalid: [
    {
      code: `/* banned */`,
      options: [{ selector, message }],
      errors: [{ message }],
    },
  ],
})
```

Cover one valid near-miss (same callee, different arg) so the selector is
not wider than the review comment.

## Custom rule

1. `eslint-plugin-<product>/rules/<name>.js` — ESM `export default { meta, create }`
2. Export from `index.js`
3. Enable in `eslint.config.js` (`error`, or `warn` if the tree is dirty)
4. `__tests__/<name>.test.js` RuleTester — valid + invalid, including the
   bypass the reviewer would try (`as` instead of `!`, import-and-still-hand-roll)
5. Plugin README: what / why / invalid / valid / exemptions
6. **Delete** the overlay / CLAUDE / skill BAD/GOOD block in the **same** change
7. Coding-standards: one sentence + rule name. No second essay.

Exempt test files when wrappers are idiomatic there. Prefer config
`allowedFiles` over silent “import the wrapper and skip the file” (agents
game that).

Disable comments on raw-HTTP-style rules must require `-- justification`.

## Skill / CLAUDE edits

Inbox row (lint cannot see it):

```markdown
| Search for              | Why lint is weak                    |
| ----------------------- | ----------------------------------- |
| `reset(` in edit modals | Temporal: keyed on `[isOpen, item]` |
```

Include a grep the next reviewer can run. Quote the source PR.

Outbox (lint owns it now):

```markdown
Edit-modal `reset()` — Enforced by ESLint `product/require-edit-modal-reset`.
```

Then delete the table row and the BAD/GOOD snippet.

## Hygiene grep (run at the end)

In the product checkout, fail the harvest if a skill still tells people to
grep a pattern `eslint.config.js` already errors on:

```bash
# Example — adjust to this repo's error-level messages
rg -n "formState\\.isSubmitting|span aria-label" \
  .claude/skills frontend/CLAUDE.md CLAUDE.md AGENTS.md
```

If it hits, you did not finish Step 6.

## Call-site migration

Error-level rules must not land on a red tree. Fix or (rarely) justify with
`-- reason`. Do not use `as` to silence `@typescript-eslint/no-non-null-assertion`
when the surrounding code uses `??` fallbacks; follow the project's established
null-handling conventions.

E2E: replacing `waitForLoadState('networkidle')` requires a **real** wait
(locator / in-flight response), not a deleted wait. Replacing `.nth()` /
PF class locators requires a semantic locator that still matches PF6.
