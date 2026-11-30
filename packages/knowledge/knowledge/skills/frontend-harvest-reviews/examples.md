# Generic example: promoting recurring review feedback

This hypothetical example shows how a UI project can move repeated review
feedback into enforceable checks. Names and paths are illustrative; adapt them
to the project's own conventions.

## Feedback promoted to checks

| Recurring issue                                                  | Possible mechanism                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| Nested component definitions                                     | Custom lint rule with rule tests                              |
| Unapproved documentation URLs                                    | URL lint rule with documented exemptions                      |
| Non-null assertions in application code                          | TypeScript ESLint rule                                        |
| Native select elements where a design-system control is required | Restricted-syntax selector                                    |
| Waiting for network idle in browser tests                        | Restricted-syntax selector with a meaningful wait replacement |
| Positional browser locators                                      | Restricted-property rule and semantic locators                |
| Design-system class selectors in browser tests                   | Restrict raw class-based locators                             |
| TODO comments without a tracked follow-up                        | Warning rule with a short issue reference                     |

Migrate affected call sites in the same change so the project's checks stay
green. Replace brittle waits with a locator or response condition that reflects
the behavior under test.

## Feedback kept as guidance

| Issue                                                   | Why it needs human judgment                          |
| ------------------------------------------------------- | ---------------------------------------------------- |
| Whether a type assertion matches a domain contract      | The correct contract depends on application behavior |
| Whether an accessibility check covers a new interaction | A rule cannot judge the full user experience         |
| Whether an error state has a useful recovery path       | The right action depends on the operation            |

When reviewing a promotion change, separate comments on the original feature
from comments about the new rule. Fix rule implementation feedback in the same
change, then continue collecting new feedback independently.
