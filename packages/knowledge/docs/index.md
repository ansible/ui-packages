# Frontend knowledge catalog

This package distributes reusable frontend skills as agent-readable Markdown. It
includes a searchable catalog and an optional read-only MCP server for discovery
and retrieval.

Skills remain instructions, not executable tools. The MCP server exposes each
document as a resource and offers `search_knowledge` only for dynamic lookup.

## Use it

Install a published, pinned version, then configure an MCP client to run
`frontend-knowledge` over stdio. Replace `<version>` with the release you want:

```json
{
  "mcpServers": {
    "frontend-knowledge": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@ansible/frontend-knowledge@<version>"]
    }
  }
}
```

The catalog is available at `knowledge://catalog`; each entry has a stable
`knowledge://<id>` resource URI.

The catalog includes the shipped skills and their supplementary Markdown files.

The package also ships the raw Markdown under `content/` for agent hosts that load
skills directly from their filesystem. Pin a package version; do not auto-upgrade
from a moving branch.
