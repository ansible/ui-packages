---
name: frontend-library-references
description: >
  Fetch current llms.txt / official docs for React, Zod, Vitest, Vite,
  TanStack Query, Storybook, PatternFly, and related libraries before writing
  code against them. Use when implementing or reviewing frontend library usage.
---

# Library references

**Before writing code against a library that publishes `llms.txt`, fetch it.**
Do not rely on training data. APIs change across major versions.

This pack assumes **React 19**, **TypeScript**, **PatternFly 6**. If the app is
React 18, still fetch React docs — then ignore React 19-only rules in
`frontend-coding-standards`.

## Libraries with `llms.txt`

| Library         | Fetch when                      | URL                                         |
| --------------- | ------------------------------- | ------------------------------------------- |
| React           | Any React code                  | https://react.dev/llms.txt                  |
| Zod             | Any schema                      | https://zod.dev/llms.txt                    |
| Zustand         | Global client stores (optional) | https://zustand.docs.pmnd.rs/llms.txt       |
| Vitest          | Tests or Vitest config          | https://vitest.dev/llms.txt                 |
| Vite            | Build / dev server              | https://vite.dev/llms.txt                   |
| TanStack Query  | Server state                    | https://tanstack.com/query/latest/llms.txt  |
| TanStack Router | If the app uses it              | https://tanstack.com/router/latest/llms.txt |
| Storybook       | Stories                         | https://storybook.js.org/llms.txt           |
| dnd-kit         | Drag and drop                   | https://dndkit.com/llms.txt                 |
| React Flow      | Only if the app has a canvas    | https://reactflow.dev/llms.txt              |

## Official docs (no llms.txt)

| Library         | Docs                                            |
| --------------- | ----------------------------------------------- |
| TypeScript      | https://www.typescriptlang.org/docs/            |
| React Hook Form | https://react-hook-form.com/docs                |
| Testing Library | https://testing-library.com/docs/               |
| Playwright      | https://playwright.dev/docs/intro               |
| PatternFly      | Use the documentation for the installed version |
| openapi-fetch   | https://openapi-ts.dev/openapi-fetch/           |

Overlay may add product libraries. Do not add workflow-canvas libs unless the
app actually has a canvas.
