import { describe, expect, it } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { getCatalog, getKnowledge, searchKnowledge } from '../src/index.js'
import { createKnowledgeServer } from '../src/server.js'
import goldenPrompts from './golden-prompts.json' with { type: 'json' }

/** Ignore case, emphasis markers, and whitespace differences in content assertions. */
function normalizeMarkdown(value: string): string {
  return value.toLocaleLowerCase().replace(/[*_`]/g, '').replace(/\s+/g, ' ')
}

describe('knowledge catalog', () => {
  it('contains valid, retrievable entries', () => {
    const catalog = getCatalog()
    expect(catalog.entries.length).toBeGreaterThan(10)
    for (const entry of catalog.entries) {
      expect(entry.uri).toBe(`knowledge://${entry.id}`)
      expect(getKnowledge(entry)).not.toHaveLength(0)
    }

    expect(catalog.entries).toContainEqual(expect.objectContaining({ id: 'skills/frontend-harvest-reviews/examples' }))
    const featureEntry = catalog.entries.find((entry) => entry.name === 'frontend-build-ui-feature')
    expect(featureEntry).toBeDefined()
    if (!featureEntry) throw new Error('Build feature skill is missing.')
    expect(featureEntry.description.length).toBeGreaterThan(80)
  })

  it.each(goldenPrompts)('satisfies golden prompt: $prompt', ({ query, expectedId, requiredTerms }) => {
    const entry = searchKnowledge(query).find((result) => result.id === expectedId)
    expect(entry).toBeDefined()
    if (!entry) throw new Error(`Golden prompt did not find ${expectedId}.`)
    const knowledge = normalizeMarkdown(getKnowledge(entry))
    for (const term of requiredTerms) {
      expect(knowledge).toContain(normalizeMarkdown(term))
    }
  })

  it('rejects paths outside the packaged content', () => {
    const entry = getCatalog().entries[0]
    if (!entry) throw new Error('Catalog is empty.')
    expect(() => getKnowledge({ ...entry, path: '../package.json' })).toThrow(/inside the package content directory/)
  })

  it('exposes catalog resources and a read-only search tool over MCP', async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    const server = createKnowledgeServer()
    const client = new Client({ name: 'knowledge-test', version: '1.0.0' })
    await server.connect(serverTransport)
    await client.connect(clientTransport)

    const resources = await client.listResources()
    const tools = await client.listTools()
    const result = await client.callTool({
      name: 'search_knowledge',
      arguments: { query: 'Playwright' },
    })

    expect(resources.resources.some((resource) => resource.uri === 'knowledge://catalog')).toBe(true)
    expect(tools.tools).toMatchObject([{ name: 'search_knowledge', annotations: { readOnlyHint: true } }])
    expect(result.content).toContainEqual(expect.objectContaining({ type: 'text' }))
    await client.close()
    await server.close()
  })
})
