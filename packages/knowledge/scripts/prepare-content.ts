import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { KNOWLEDGE_ENTRY_KIND, type KnowledgeEntry } from '../src/types.js'

const packageRoot = fileURLToPath(new URL('..', import.meta.url))
const skillRoot = join(packageRoot, 'knowledge', 'skills')
const contentRoot = join(packageRoot, 'content')

/** Extract required skill metadata and reject missing or incomplete frontmatter. */
function frontmatter(markdown: string): Pick<KnowledgeEntry, 'name' | 'description'> {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (!match) throw new Error('Missing YAML frontmatter.')
  const frontmatterText = match[1]
  if (!frontmatterText) throw new Error('Missing YAML frontmatter contents.')
  const lines = frontmatterText.split(/\r?\n/)
  const name = lines
    .find((line) => /^name:\s*/.test(line))
    ?.replace(/^name:\s*/, '')
    .trim()
  const descriptionIndex = lines.findIndex((line) => /^description:\s*/.test(line))
  const descriptionLines =
    descriptionIndex === -1 ? [] : lines.slice(descriptionIndex + 1).filter((line) => !/^\w+:\s*/.test(line))
  const descriptionHeader = lines[descriptionIndex]?.replace(/^description:\s*>?\s*/, '')
  if (descriptionHeader?.trim()) descriptionLines.unshift(descriptionHeader)
  const description = descriptionLines
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
  if (!name || !description) throw new Error('Frontmatter must contain name and description.')
  return { name, description }
}

/** Recursively list Markdown paths relative to a directory in stable order. */
async function markdownFiles(root: string, prefix = ''): Promise<string[]> {
  const files: string[] = []
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const source = join(root, entry.name)
    const relativePath = join(prefix, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await markdownFiles(source, relativePath)))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(relativePath)
    }
  }
  return files.sort()
}

/** Normalize filesystem separators for paths stored in the portable catalog. */
function slashPath(path: string): string {
  return path.split(sep).join('/')
}

/** Use the first Markdown title, falling back to the supplied path. */
function title(markdown: string, fallback: string): string {
  return markdown.match(/^#\s+(.+)$/m)?.[1] ?? fallback
}

const skillDirectories = (await readdir(skillRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && entry.name.startsWith('frontend-'))
  .map((entry) => entry.name)
  .sort()

await rm(contentRoot, { recursive: true, force: true })
await mkdir(contentRoot, { recursive: true })
await cp(skillRoot, join(contentRoot, 'skills'), {
  recursive: true,
  /** Exclude executable skill scripts from the packaged documentation. */
  filter: (source) => !source.split(sep).includes('scripts') && !source.endsWith('.py'),
})

const entries: KnowledgeEntry[] = []
for (const directory of skillDirectories) {
  const skillSourceRoot = join(skillRoot, directory)
  const skillMarkdownPaths = await markdownFiles(skillSourceRoot)
  const skillMarkdownPath = skillMarkdownPaths.find((path) => path === 'SKILL.md')
  if (!skillMarkdownPath) throw new Error(`Missing SKILL.md for ${directory}.`)
  const source = join(skillSourceRoot, skillMarkdownPath)
  const markdown = await readFile(source, 'utf8')
  const metadata = frontmatter(markdown)
  entries.push({
    id: `skills/${metadata.name}`,
    kind: KNOWLEDGE_ENTRY_KIND.SKILL,
    name: metadata.name,
    description: metadata.description,
    path: `skills/${directory}/SKILL.md`,
    uri: `knowledge://skills/${metadata.name}`,
  })

  for (const markdownPath of skillMarkdownPaths) {
    if (markdownPath === skillMarkdownPath) continue
    const sourcePath = join(skillSourceRoot, markdownPath)
    const supplementaryMarkdown = await readFile(sourcePath, 'utf8')
    const contentPath = `skills/${directory}/${slashPath(markdownPath)}`
    const id = contentPath.replace(/\.md$/, '')
    entries.push({
      id,
      kind: KNOWLEDGE_ENTRY_KIND.DOCUMENT,
      name: title(supplementaryMarkdown, markdownPath),
      description: `Supplementary documentation: ${title(supplementaryMarkdown, markdownPath)}`,
      path: contentPath,
      uri: `knowledge://${id}`,
    })
  }
}

await writeFile(join(contentRoot, 'catalog.json'), `${JSON.stringify({ version: 1, entries }, null, 2)}\n`)
await cp(join(packageRoot, 'docs', 'index.md'), join(packageRoot, 'README.md'))
