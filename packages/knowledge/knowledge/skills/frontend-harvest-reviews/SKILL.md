---
name: frontend-harvest-reviews
description: >
  Fetch all GitHub PR comments by one reviewer login, cluster repeating
  misses, and promote them into overlay skills or ESLint (same PR deletes the
  skill line). Use when given a GitHub nickname, asked to harvest / ingest
  human reviews, or to keep the promotion loop current.
user-invocable: true
---

# Harvest reviewer comments

Turns human reviewer comments into **inbox** guidance or **outbox** enforcement
(ESLint / Stylelint / `tsc` / knip). Policy: `frontend-promotion-loop`. See
[examples.md](examples.md) for a generic worked example and
[reference.md](reference.md) for rule-writing guidance.

Do **not** add executable agent hooks. Skills stay markdown.

## Inputs

Ask only what is missing, then run.

| Input                | Required         | Default                                                              |
| -------------------- | ---------------- | -------------------------------------------------------------------- |
| GitHub login         | yes              | —                                                                    |
| Repos (`owner/name`) | no               | Project review configuration, else ask which repositories to include |
| `--since YYYY-MM-DD` | no               | Overlay window, else last 90 days                                    |
| Change checkout      | yes before edits | Use the checkout for the project where the rule should be applied    |

If this session is a shared knowledge catalog, harvesting is allowed, but
project-specific lint and skill edits belong in the consuming project. Ask for
that checkout before editing.

## Step 1 — Fetch

Use the project's approved GitHub client or CLI to fetch comments for the
specified reviewer, repositories, and date range. Preserve each comment's
source reference. If authenticated access is unavailable, do **not** invent
comments; resolve access or repository selection first.

Read the JSON. Ignore rows with `skip_reason` (acks, `/retest`, bots). Still
read a skipped row if the user asked to include nits.

## Step 2 — Cluster

Group remaining comments by **the rule the reviewer wanted**, not by file.

One cluster = same instruction an agent could follow next time
(`don't use .nth()`, `no unsafe as`, `use overlay confirm dialog`).

Drop:

- One-off correctness on that PR (wrong variable, missed test for _this_ bug)
- Process (`please rebase`, CI flakes with no pattern)
- Optional / “feel free to ignore” unless it restates a standard

Keep:

- Count ≥ 2 across PRs
- Count = 1 **if** the reviewer states a general rule (“we always”,
  “checklist”, “don’t”, “use X instead of Y”)

Cite `pr_url` + a short quote in every cluster. Do not paraphrase away the
standard.

## Step 3 — Dedup against the tree

In the **product** checkout (overlay paths):

1. `eslint.config.js` / plugin README — is this already an **error**?
2. Overlay **Review remainder** table + app CLAUDE checklist
3. Portable skills only if the miss has no product names

If lint already errors on it: action is **delete** the leftover skill/checklist
row, not a new rule. Dual source of truth is a failed promotion.

## Step 4 — Classify (one row per cluster)

```text
Can a machine see it from AST, imports, or a file convention?
  NO  → inbox this week: overlay row + CLAUDE line + a grep
  YES → outbox: prefer no-restricted-syntax / no-restricted-imports /
        no-restricted-properties; custom rule only if a selector is weak.
        RuleTester (or selector test) required.
        DELETE the skill/checklist prose in the SAME change.
        Leave one sentence: “Enforced by ESLint `rule-name`.”
```

Dirty tree: `warn` + dated promote-to-error note. Do not keep a parallel
sermon in the skill.

**Portable vs overlay:** wrapper names, typed-client paths, `useDocLink`,
toasts → overlay / product plugin. PF-generic / Playwright-generic that two
apps share → this pack (separate change).

## Step 5 — Plan, then wait

Show this table. Do not edit files until the user confirms.

| Theme | n   | Sample PRs | Already lint? | Action                 | Destination                   |
| ----- | --- | ---------- | ------------- | ---------------------- | ----------------------------- |
| …     | 3   | #12 #18    | no            | `no-restricted-syntax` | product `eslint.config.js`    |
| …     | 2   | #20        | no            | overlay row + grep     | `frontend-overlay` remainder  |
| …     | 2   | #5         | **error**     | delete skill row       | `frontend-pr-review` / CLAUDE |

Skip list under the table (one-offs). If nothing promotes, say so and stop.

## Step 6 — Implement (after yes)

Follow [reference.md](reference.md). Keep related changes together in one PR
and commit series:

1. Rule or overlay row
2. Tests for rules (RuleTester / selector test)
3. Migrate call sites the new **error** now flags (do not leave the tree red)
4. Skill / CLAUDE: delete BAD/GOOD essays the linter now owns
5. Plugin README + one-line pointer in coding-standards if you added a custom rule

Do not “enforce” by growing the PF UX skill with another example dump.
Examples live in Storybook or the rule test file.

## Step 7 — PR

Project repo, not this catalog (unless Step 4 said portable). Title like
`chore(eslint): promote <theme> from <login> review comments`. Body: cluster
table + source comment links. Test plan: plugin tests + `npm run check` (or
overlay equivalent).

Never `--no-verify`. Never executable hooks. Never `@latest` MCP pins.

## Constraints

- One reviewer per run. Re-run the skill for a second login.
- Do not harvest the PR author’s own replies as “standards.”
- Do not copy project-specific wrapper names into portable skills.
- Do not re-add per-PR visual regression or agent hooks.
- Ask the project’s UX owner to review changes to `frontend-patternfly-ux`.
