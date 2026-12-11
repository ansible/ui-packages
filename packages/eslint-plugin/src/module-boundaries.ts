import type { ESLint, Linter } from 'eslint'
import { realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import boundaries from 'eslint-plugin-boundaries'

export interface ModuleBoundariesOptions {
  /** Absolute root of the consuming project. */
  rootPath: string
  /** ESLint globs to include in boundary analysis. */
  files: string[]
  /** One glob per module folder, such as src/features/* or packages/*. */
  modulePatterns: string[]
  /** Public API files within the module patterns. */
  publicEntryPatterns: string[]
  /** TypeScript project used to resolve aliases and workspace package exports. */
  tsconfigPath: string
  /** Narrow file globs whose legacy imports may bypass the public-entry rule. */
  exceptions?: string[]
}

/**
 * Creates a flat config for a project-specific module layout.
 *
 * Cross-module imports are denied by default. Projects may import another
 * module's explicitly categorized public entry; files inside their own module
 * remain available to that module.
 */
export function createModuleBoundariesConfig(options: ModuleBoundariesOptions): Linter.Config {
  const requestedRootPath = resolve(options.rootPath)
  const rootPath = realpathSync(requestedRootPath)
  const tsconfigPath = resolve(rootPath, options.tsconfigPath)

  /** Creates file categories that match project-relative and absolute paths. */
  const descriptors = (patterns: string[], category: string) =>
    patterns.flatMap((pattern) =>
      [...new Set([pattern, resolve(rootPath, pattern), resolve(requestedRootPath, pattern)])].map(
        (descriptorPattern) => ({ category, pattern: descriptorPattern }),
      ),
    )

  return {
    files: options.files,
    plugins: { boundaries: boundaries as unknown as ESLint.Plugin },
    settings: {
      'boundaries/root-path': rootPath,
      'boundaries/elements': options.modulePatterns.map((pattern) => ({
        type: 'module',
        pattern,
      })),
      'boundaries/files': [
        // Resolvers may return canonical or lexical project paths, so classify
        // project-relative and both absolute file path representations.
        ...descriptors(options.publicEntryPatterns, 'public-entry'),
        ...descriptors(options.exceptions ?? [], 'boundary-exception'),
      ],
      'boundaries/flag-as-external': {
        // A misspelled local alias must not be silently treated as an npm package.
        unresolvableAlias: false,
      },
      // ESLint loads the resolver by name from this setting.
      'import/resolver': {
        typescript: {
          project: tsconfigPath,
        },
      },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'module' } },
              allow: {
                to: {
                  element: { type: 'module' },
                  file: { categories: 'public-entry' },
                },
              },
            },
            {
              // This exception applies only when the importing file matches an
              // explicit boundary-exception descriptor.
              from: { file: { categories: 'boundary-exception' } },
              allow: { to: { element: { type: 'module' } } },
            },
          ],
        },
      ],
      'boundaries/no-unknown-dependencies': ['error', { require: 'any' }],
      'boundaries/no-unknown-files': 'error',
    },
  }
}
