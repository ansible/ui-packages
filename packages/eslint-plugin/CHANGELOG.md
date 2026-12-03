# @ansible/eslint-plugin

## 0.2.0

### Minor Changes

- 3fa15aa: Add support for ESLint 9 consumers while retaining ESLint 10 support.
- 8332934: `@ansible/no-unapproved-http-client` detects aliases of the global fetch API when disallowFetch is enabled.

## 0.1.0

### Minor Changes

- 2a1b00c: Add an opt-in no-hardcoded-doc-urls rule. Consumers provide their own documentation URL prefixes.
- 2a1b00c: Add opt-in HTTP-client checks with configurable approved modules and browser API policies.
- 2a1b00c: Add the configurable no-hardcoded-api-prefix rule and opt-in api-paths config. Consumers provide their own API roots and client helpers.
- 30ef7c1: Add the ESLint plugin to the shared package workspace.
