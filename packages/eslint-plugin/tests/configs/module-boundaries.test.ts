import { ESLint } from '../eslint.js'
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { tmpdir } from 'node:os'
import parser from '@typescript-eslint/parser'
import { describe, expect, it } from 'vitest'

import ansible, { createModuleBoundariesConfig } from '@ansible/eslint-plugin'

/** Writes a file map into a temporary fixture project. */
async function writeTree(root: string, files: Record<string, string>): Promise<void> {
  for (const [name, contents] of Object.entries(files)) {
    const path = join(root, name)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, contents)
  }
}

/** Lints fixture paths with both the app parser and boundary configs. */
async function lintProject(
  root: string,
  files: string[],
  modulePatterns: string[],
  publicEntryPatterns: string[],
  exceptions: string[] = [],
) {
  const canonicalRoot = await realpath(root)
  const eslint = new ESLint({
    cwd: canonicalRoot,
    overrideConfigFile: true,
    overrideConfig: [
      ...(ansible.configs.recommended ?? []),
      {
        files: ['**/*.ts'],
        languageOptions: {
          parser,
          parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
        },
      },
      createModuleBoundariesConfig({
        rootPath: root,
        files: ['**/*.ts'],
        modulePatterns,
        publicEntryPatterns,
        tsconfigPath: join(root, 'tsconfig.json'),
        exceptions,
      }),
      {
        files: ['**/*.ts'],
        rules: { '@ansible/no-barrel-files': 'error' },
      },
    ],
    ignore: false,
  })
  const results = await eslint.lintFiles(files.map((file) => join(canonicalRoot, file)))
  return new Map(results.map((result) => [relative(canonicalRoot, result.filePath), result.messages]))
}

/** Runs a fixture callback in a disposable project directory. */
async function withTempProject<T>(prefix: string, run: (root: string) => Promise<T>): Promise<T> {
  const root = await mkdtemp(join(tmpdir(), prefix))
  try {
    return await run(root)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

/** Returns non-null rule IDs reported for one fixture file. */
function rulesFor(results: Map<string, { ruleId: string | null }[]>, file: string): string[] {
  return (results.get(file) ?? []).flatMap((message) => (message.ruleId ? [message.ruleId] : []))
}

describe('module boundary configs', () => {
  it('checks feature folders, aliases, exceptions, and the existing no-barrel rule', async () => {
    await withTempProject('module-features-', async (root) => {
      const files = {
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            baseUrl: '.',
            paths: {
              '@features/*': ['./src/features/*'],
              '@legacy/*': ['./src/legacy/*'],
            },
          },
        }),
        'src/features/orders/public.ts': 'export const orderTotal = 10;\n',
        'src/features/orders/private/ledger.ts':
          'export interface LedgerEntry { amount: number }\nexport const internalAmount = 10;\n',
        'src/features/cart/service.ts': "export const cartName = 'cart';\n",
        'src/features/cart/barrel.ts': "export { cartName } from './service';\n",
        'src/features/cart/allowed-relative.ts': "import { orderTotal } from '../orders/public';\nvoid orderTotal;\n",
        'src/features/cart/allowed-alias.ts':
          "import { orderTotal } from '@features/orders/public';\nvoid orderTotal;\n",
        'src/features/cart/forbidden-relative.ts':
          "import { internalAmount } from '../orders/private/ledger';\nvoid internalAmount;\n",
        'src/features/cart/forbidden-type.ts':
          "import type { LedgerEntry } from '@features/orders/private/ledger';\nconst entry: LedgerEntry = { amount: 1 };\nvoid entry;\n",
        'src/features/cart/forbidden-reexport.ts':
          "export { internalAmount } from '@features/orders/private/ledger';\n",
        'src/features/cart/forbidden-dynamic.ts':
          "const pending = import('@features/orders/private/ledger');\nvoid pending;\n",
        'src/features/cart/unresolved.ts': "import { missing } from '@features/missing/public';\nvoid missing;\n",
        'src/features/cart/forbidden-exception-target.ts':
          "import { legacyAmount } from '@legacy/integration-shim';\nvoid legacyAmount;\n",
        'src/outside.ts': 'export const outside = true;\n',
        'src/legacy/integration-shim.ts':
          "export const legacyAmount = 1;\nimport { internalAmount } from '@features/orders/private/ledger';\nvoid internalAmount;\n",
      }
      await writeTree(root, files)
      const results = await lintProject(
        root,
        Object.keys(files).filter((file) => file.endsWith('.ts')),
        ['src/features/*'],
        ['src/features/*/public.ts'],
        ['src/legacy/integration-shim.ts'],
      )

      expect(rulesFor(results, 'src/features/cart/allowed-relative.ts')).toEqual([])
      expect(rulesFor(results, 'src/features/cart/allowed-alias.ts')).toEqual([])
      expect(rulesFor(results, 'src/features/cart/forbidden-relative.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'src/features/cart/forbidden-type.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'src/features/cart/forbidden-reexport.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'src/features/cart/forbidden-dynamic.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'src/features/cart/unresolved.ts')).toContain('boundaries/no-unknown-dependencies')
      expect(rulesFor(results, 'src/features/cart/forbidden-exception-target.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'src/outside.ts')).toContain('boundaries/no-unknown-files')
      expect(rulesFor(results, 'src/legacy/integration-shim.ts')).toEqual([])
      expect(rulesFor(results, 'src/features/cart/barrel.ts')).toContain('@ansible/no-barrel-files')
      expect(rulesFor(results, 'src/features/cart/barrel.ts')).not.toContain('boundaries/dependencies')
    })
  })

  it('checks workspace package names and public exports without admitting private paths', async () => {
    await withTempProject('module-workspaces-', async (root) => {
      const files = {
        'package.json': JSON.stringify({ private: true, workspaces: ['packages/*'] }),
        'tsconfig.json': JSON.stringify({ compilerOptions: {} }),
        'packages/orders/package.json': JSON.stringify({
          name: '@fixture/orders',
          version: '1.0.0',
          type: 'module',
          exports: { '.': './src/public.ts', './internal/*': './src/internal/*' },
        }),
        'packages/cart/package.json': JSON.stringify({
          name: '@fixture/cart',
          version: '1.0.0',
          type: 'module',
          dependencies: { '@fixture/orders': '1.0.0' },
        }),
        'packages/orders/src/public.ts': 'export const orderTotal = 10;\n',
        'packages/orders/src/internal/ledger.ts':
          'export interface LedgerEntry { amount: number }\nexport const internalAmount = 10;\n',
        'packages/cart/src/service.ts': "export const cartName = 'cart';\n",
        'packages/cart/src/barrel.ts': "export { cartName } from './service';\n",
        'packages/cart/src/allowed-package.ts': "import { orderTotal } from '@fixture/orders';\nvoid orderTotal;\n",
        'packages/cart/src/forbidden-package.ts':
          "import { internalAmount } from '@fixture/orders/internal/ledger';\nvoid internalAmount;\n",
        'packages/cart/src/forbidden-type.ts':
          "import type { LedgerEntry } from '@fixture/orders/internal/ledger';\nconst entry: LedgerEntry = { amount: 1 };\nvoid entry;\n",
        'packages/cart/src/forbidden-reexport.ts':
          "export { internalAmount } from '@fixture/orders/internal/ledger';\n",
        'packages/cart/src/forbidden-dynamic.ts':
          "const pending = import('@fixture/orders/internal/ledger');\nvoid pending;\n",
        'packages/cart/src/unresolved.ts': "import { missing } from '@fixture/missing';\nvoid missing;\n",
        'src/outside.ts': 'export const outside = true;\n',
      }
      await writeTree(root, files)
      const link = join(root, 'node_modules', '@fixture', 'orders')
      await mkdir(dirname(link), { recursive: true })
      await symlink(join(root, 'packages', 'orders'), link, 'dir')
      const results = await lintProject(
        root,
        Object.keys(files).filter((file) => file.endsWith('.ts')),
        ['packages/*'],
        ['packages/*/src/public.ts'],
      )

      expect(rulesFor(results, 'packages/cart/src/allowed-package.ts')).toEqual([])
      expect(rulesFor(results, 'packages/cart/src/forbidden-package.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'packages/cart/src/forbidden-type.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'packages/cart/src/forbidden-reexport.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'packages/cart/src/forbidden-dynamic.ts')).toContain('boundaries/dependencies')
      expect(rulesFor(results, 'packages/cart/src/unresolved.ts')).toContain('boundaries/no-unknown-dependencies')
      expect(rulesFor(results, 'src/outside.ts')).toContain('boundaries/no-unknown-files')
      expect(rulesFor(results, 'packages/cart/src/barrel.ts')).toContain('@ansible/no-barrel-files')
    })
  })
})
