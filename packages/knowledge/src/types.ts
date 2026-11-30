export const KNOWLEDGE_ENTRY_KIND = {
  SKILL: 'skill',
  DOCUMENT: 'document',
} as const

export type KnowledgeEntryKind = (typeof KNOWLEDGE_ENTRY_KIND)[keyof typeof KNOWLEDGE_ENTRY_KIND]

export type KnowledgeEntry = {
  id: string
  kind: KnowledgeEntryKind
  name: string
  description: string
  path: string
  uri: string
}

export type Catalog = { version: number; entries: KnowledgeEntry[] }
