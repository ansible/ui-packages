---
name: frontend-promotion-loop
description: >
  Promote repeating review misses from skills into ESLint (or Stylelint/tsc)
  and delete the skill line in the same PR. Use after a human PR comment seen
  twice, or when a skill still restates a rule the linter already owns.
---

# Promotion loop

Skills are the **inbox**. ESLint (or Stylelint / `tsc` / knip) is the **outbox**.
Skills should get shorter. Do not add executable agent hooks to “enforce”
prompts.

```text
Human reviews a PR
     │
     ├─ one-off ────────────────────────► comment, move on
     │
     └─ seen twice (agent or human)
            │
            ▼
       Can a machine see it from AST or a file convention?
            │
       NO ──► overlay row + CLAUDE checklist this week
       │      include a grep the next reviewer can run
       │
       YES ─► add a rule + tests (RuleTester or selector test)
              enable error (or warn + dated ticket if the tree is dirty)
              DELETE the skill / checklist line in the SAME PR
              leave one sentence: “Enforced by ESLint `rule-name`.”
```

## Stays in the skill (lint is weak)

Unsafe `as` on a specific response; missing axe on a **new** surface; edit-modal
`reset()` timing; screenshots; query-invalidation completeness; “did you ask
Storybook MCP?”; unique names on repeated row controls.

## Must leave the skill

If CI already errors on the pattern, the review skill must not still tell
people to grep for it. Dual source of truth is a failed promotion.

Prefer `no-restricted-syntax` when a selector is enough. Custom rule when you
need options or better messages. Plugin README + coding-standards pointer —
no duplicate BAD/GOOD essays.

## How feedback enters the inbox

| Signal                              | This week                                                   |
| ----------------------------------- | ----------------------------------------------------------- |
| Same review comment on two PRs      | Overlay row or grep, with an example from the second PR     |
| Agent ignores a line twice          | Shorten it, or promote to lint                              |
| UX audit                            | Patch `frontend-patternfly-ux` the same sprint              |
| Humans re-introduce a Sonar finding | Cherry-pick **one** rule into ESLint — not the whole preset |
| `warn` that new code still violates | Promote to `error` or `--max-warnings 0`                    |

The person who wrote the comment owns the follow-up (skill row or lint rule)
unless they hand it to platform/UX.

To run the loop from a reviewer’s GitHub login (fetch → cluster → lint or
skill row), use `frontend-harvest-reviews`. This file is the policy; that
skill is the workflow. See [examples.md](../frontend-harvest-reviews/examples.md)
for a generic worked example.

Ownership of portable skills vs overlay: AST-generic rules can move upstream
into this pack; wrapper names stay in the product overlay.
