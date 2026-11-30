import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { version } from '../package.json' with { type: 'json' }
import { z } from 'zod'
import { getCatalog, getKnowledge, searchKnowledge } from './index.js'

/** Register catalog resources and a read-only search tool on a new MCP server. */
export function createKnowledgeServer() {
  const server = new McpServer({
    name: 'frontend-knowledge',
    version,
  })
  const catalog = getCatalog()

  server.registerResource(
    'knowledge-catalog',
    'knowledge://catalog',
    {
      description: 'Catalog of shared frontend skills and documentation.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [{ uri: uri.href, text: JSON.stringify(catalog, null, 2), mimeType: 'application/json' }],
    }),
  )

  for (const entry of catalog.entries) {
    server.registerResource(
      entry.id,
      entry.uri,
      {
        description: entry.description,
        mimeType: 'text/markdown',
      },
      async (uri) => ({
        contents: [{ uri: uri.href, text: getKnowledge(entry), mimeType: 'text/markdown' }],
      }),
    )
  }

  server.registerTool(
    'search_knowledge',
    {
      title: 'Search frontend knowledge',
      description: 'Find shared frontend skills and documentation by topic.',
      inputSchema: { query: z.string().min(1), limit: z.number().int().min(1).max(25).default(10) },
      annotations: { readOnlyHint: true },
    },
    ({ query, limit }) => ({
      content: [{ type: 'text', text: JSON.stringify(searchKnowledge(query, limit), null, 2) }],
    }),
  )

  return server
}

/** Connect the knowledge server to standard input and output for CLI clients. */
async function main() {
  const server = createKnowledgeServer()
  await server.connect(new StdioServerTransport())
}

/** Detect direct execution through real filesystem paths, including executable symlinks. */
function isMainModule(): boolean {
  if (!process.argv[1]) return false
  try {
    return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
  } catch {
    return false
  }
}

if (isMainModule()) await main()
