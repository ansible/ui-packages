---
name: frontend-patternfly-ux
description: >
  PatternFly 6 UX: PF-first component selection, page archetypes, empty states,
  modals, buttons, tokens, a11y, Storybook MCP. Use when writing or reviewing
  visible UI. Check project guidance for app-specific wrapper names.
---

# PatternFly UX (portable)

> Fetch library docs from `frontend-library-references` before writing React.
> Verify props via **PatternFly MCP** (official PF) and **Storybook MCP** (this
> app’s wrappers). Never invent props. If Storybook is not running, start it or
> ask — do not guess.

## PF-first

1. Search overlay components
2. Search PatternFly docs / MCP
3. Thin wrapper around PF — do not start from a custom `div`
4. Gaps: check PF → UX → upstream PF issue → track override. No snowflake CSS

Layout: use the application's shared shell and content components. Theming:
PatternFly Unified Theme and tokens. Reusable components must not bake in outer
margin.

Icons: follow the app's established prefix for custom icons. Empty-state icons
may be PF `PlusCircleIcon`, `SearchIcon`, `ExclamationCircleIcon`, `LockIcon`,
or `WrenchIcon`.

## Page archetypes

Compose pages; do not invent a new skeleton per route. Overlay names the
wrappers. Structure:

```text
App shell
  main
    Page
      PageHeader (title, primary action rightmost, optional breadcrumbs)
      PageBody
        Panel → PanelMain → PanelMainBody
          table | form (max-width ~600px) | tabs
```

| Archetype | Notes                                                                 |
| --------- | --------------------------------------------------------------------- |
| List      | Header create CTA → filter + table + pagination footer                |
| Detail    | Breadcrumbs → header → tabs/content                                   |
| Form      | Breadcrumbs → header → panel **footer** = Save/Cancel (`ActionGroup`) |
| Error     | Same chrome; error/empty **inside** the panel, not a blank page       |

Form actions live in a **pinned panel footer**, not the page header.

## Empty states (PF EmptyState)

| Scenario          | Title                        | CTA                            |
| ----------------- | ---------------------------- | ------------------------------ |
| No data           | `No [resources] yet`         | `Create [resource]` if allowed |
| No filter results | `No results found`           | `Clear all filters`            |
| Load error        | `Unable to load [resources]` | `Retry`                        |
| Bad id / 404      | `Invalid …` / `… not found`  | Link to list                   |
| No access         | Permission copy              | —                              |

Hide the header create CTA when the empty state already has that CTA.
List pages: error/loading → truly empty (hide filters) → data or active filters.

## Modals

| Size   | Use                       |
| ------ | ------------------------- |
| Small  | Confirmations, 1–3 fields |
| Medium | Default create/edit       |
| Large  | Dense read-only / review  |

Buttons left-aligned: primary, then secondary, then cancel `variant="link"`.
Destructive confirmations: overlay confirmation component (warning icon;
irreversible → acknowledgement checkbox). Title ends with `?`. Body states
what happens — not “Are you sure…”.

Non-dismissible: omit `onClose` so PF does not render X / Escape (secrets,
session timeout).

Unsaved changes: Save (primary) / Exit without saving (secondary) / Cancel (link).

## Buttons and copy

- Sentence case everywhere except nav and page titles
- User-authored strings: display as typed
- Alerts: sentence case titles
- Primary: `Icon + Action + Resource` (“Create project”)
- Secondary: `Action + Resource`

## Content (no raw HTML chrome)

| Need         | Use                                             |
| ------------ | ----------------------------------------------- |
| Body / muted | PF `Content`                                    |
| Field hint   | `HelperText`                                    |
| Status chip  | `Label` (system) vs outline tag (user-authored) |
| Heading      | `Title` or sequential `h1`–`h6`                 |
| Lists        | PF `List`                                       |

## Styling

1. PF props/variants
2. Tokens `var(--pf-t--global--*)`
3. CSS modules — no `:global()`, no unscoped `.pf-v6-c-*` overrides
4. Inline style only for runtime-dynamic values

## Accessibility

PF does component internals. You own page landmarks, heading order, focus on
route change and modal close, labels (not placeholder-only), `aria-invalid` +
`aria-describedby`, not color-alone, keyboard-operable tooltips (`tabIndex={0}`
on non-interactive tooltip hosts).

## Storybook

Composed stories (list / detail / form / error), not knobs. Light and dark.
`autodocs` on foundational wrappers. After UI changes, preview stories if MCP
is up.

## Chrome DevTools / Playwright MCP

Verify PF classes (`pf-v6-c-*`), tokens vs px, console, keyboard. Overlay lists
the preferred browser MCP.

## Overlay-only (leave in the product)

Workflow canvases, custom themes, shell animation timings, RBAC matrices,
wrapper catalogs, product label-color maps. Name those in `frontend-overlay`.
