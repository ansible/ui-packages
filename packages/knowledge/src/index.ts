import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import type { Catalog, KnowledgeEntry } from './types.js'

export type { Catalog, KnowledgeEntry, KnowledgeEntryKind } from './types.js'

/** Resolve generated content beside the built module or from the package root in Vitest. */
function resolveContentRoot(): string {
  const moduleUrl = new URL(import.meta.url)
  if (moduleUrl.protocol !== 'file:') return resolve(process.cwd(), 'content')
  return resolve(fileURLToPath(new URL('../content/', moduleUrl)))
}

const contentRoot = resolveContentRoot()

/** Resolve a catalog entry and reject paths that escape the packaged content directory. */
function contentPath(entry: KnowledgeEntry): string {
  const candidate = resolve(contentRoot, entry.path)
  const relativePath = relative(contentRoot, candidate)
  if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error('Knowledge entry path must remain inside the package content directory.')
  }
  return candidate
}

/** Read the packaged catalog from disk on each call. */
export function getCatalog(): Catalog {
  return JSON.parse(readFileSync(join(contentRoot, 'catalog.json'), 'utf8')) as Catalog
}

/** Read an entry’s Markdown, rejecting paths outside the packaged content directory. */
export function getKnowledge(entry: KnowledgeEntry): string {
  return readFileSync(contentPath(entry), 'utf8')
}

/** Rank entries by matched query terms, breaking ties by entry ID. */
export function searchKnowledge(query: string, limit = 10): KnowledgeEntry[] {
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return getCatalog()
    .entries.map((entry) => ({
      entry,
      searchableText: `${entry.name} ${entry.description} ${entry.id} ${getKnowledge(entry)}`.toLocaleLowerCase(),
    }))
    .map(({ entry, searchableText }) => ({
      entry,
      score: terms.reduce((score, term) => score + Number(searchableText.includes(term)), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.entry.id.localeCompare(right.entry.id))
    .slice(0, limit)
    .map(({ entry }) => entry)
}
