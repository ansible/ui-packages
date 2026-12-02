# Module boundary tool decision

Checked 2026-12-02. This comparison selects a portable ESLint guardrail for
TypeScript module layouts and npm workspaces.

## Candidates

| Tool                     | Current version, license, and runtime                              | Maintenance signal                                                       | Fit                                                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| eslint-plugin-boundaries | 7.4.5, MIT, Node >=18.18, ESLint >=6                               | Published 2026-11-25; active v7 releases and current documentation       | Classifies module folders and files, applies dependency policies in ESLint, resolves TypeScript aliases, and reports unknown local imports and files.                                             |
| eslint-plugin-import-x   | 4.18.1, MIT, Node ^18.18 / ^20.9 / >=21.1, ESLint ^8.57 / ^9 / ^10 | Published 2026-11-09; current releases include rule and resolver updates | Its no-internal-modules and no-restricted-paths rules can block deep imports. It does not classify modules or provide an unknown-file rule, so path zones and exceptions need manual maintenance. |
| dependency-cruiser       | 18.9.0, MIT, Node ^22 / ^24 / >=26                                 | Published 2026-11-22; current v18 release and active rules documentation | A separate graph-validation CLI that supports workspace edges, aliases, dynamic imports, exports, and cycles. It has no direct equivalent to the unknown-file rule.                               |

Primary sources:

- [eslint-plugin-boundaries package](https://www.npmjs.com/package/eslint-plugin-boundaries), [dependency policies](https://www.jsboundaries.dev/docs/rules/dependencies/), [TypeScript support](https://www.jsboundaries.dev/docs/guides/typescript-support/), [resolver setup](https://www.jsboundaries.dev/docs/guides/custom-resolvers/), [release history](https://github.com/javierbrea/eslint-plugin-boundaries/releases)
- [eslint-plugin-import-x package](https://www.npmjs.com/package/eslint-plugin-import-x), [no-internal-modules](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-internal-modules.md), [no-restricted-paths](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-restricted-paths.md), [release history](https://github.com/un-ts/eslint-plugin-import-x/releases)
- [dependency-cruiser package](https://www.npmjs.com/package/dependency-cruiser), [rules reference](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md), [TypeScript options](https://github.com/sverweij/dependency-cruiser/blob/main/doc/options-reference.md), [release history](https://github.com/sverweij/dependency-cruiser/releases)

## Fixture results and check time

A temporary two-layout fixture was run on Node 24.21.0 with ESLint 9.39.5. It
covers nested feature folders and npm workspace packages, including relative
imports, TypeScript aliases, package names, public entries, private paths,
type-only imports, re-exports, dynamic imports, unresolved imports, and files
outside configured modules.

| Candidate                |            Result | Cold wall time | Coverage limit                                                                     |
| ------------------------ | ----------------: | -------------: | ---------------------------------------------------------------------------------- |
| eslint-plugin-boundaries |      15/15 checks |         0.45 s | Checked allowed and forbidden imports, unresolved aliases, and unclassified files. |
| eslint-plugin-import-x   |      13/13 checks |         0.44 s | No unknown-file assertion because the tool has no equivalent rule.                 |
| dependency-cruiser       | 2/2 layout checks |         0.91 s | Includes two CLI launches; no unknown-file rule.                                   |

These timings describe a tiny fixture, not a full application. Use them as a
setup-cost comparison, not as a production lint estimate. Measure a
representative application before enabling boundary checks across its full
source tree. The comparison fixture tested alternatives temporarily; the
committed package tests exercise the selected config.

The dependency-cruiser test required tsPreCompilationDeps to report type-only
imports. Workspace package names also needed explicit tsconfig paths for the
source entries. Import-x and boundaries resolved package exports and internal
subpaths through the TypeScript resolver.

## Decision

Use eslint-plugin-boundaries for the shared module policy. Element and file
descriptors model “module internals stay local; cross-module imports use an
explicit public file” directly in ESLint. The same lint run can check unknown
files and unresolved local aliases.

The exported factory uses the canonical boundaries/dependencies rule with a
public-entry file category. It avoids the deprecated boundaries/entry-point
rule. A consumer supplies its checked file globs, module folder patterns,
public-entry patterns, TypeScript config, and specific legacy exceptions. The
factory treats unresolved aliases as local so a typo cannot silently pass as an
external package.

The public source file should define an API. The existing
@ansible/no-barrel-files rule remains enabled separately; the boundary config
does not replace it. A legacy exception is scoped to one importing file and
does not make that file public to other modules.

## Adoption

The shared package config and tests are the portable tooling stage. Product
repositories should adopt it in separate changes, starting with a
representative scope, reviewing existing cross-module imports, and tracking
narrow exceptions with an owner and removal condition.
