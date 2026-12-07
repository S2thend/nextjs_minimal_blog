import fs from 'fs'
import path from 'path'

type Metadata = {
  title: string
  publishedAt: string
  date: string
  last_modified_at?: string
  summary: string
  image?: string
  lang?: string
}

function parseFrontmatter(fileContent: string) {
  let frontmatterRegex = /---\s*([\s\S]*?)\s*---/
  let match = frontmatterRegex.exec(fileContent)
  let frontMatterBlock = match![1]
  let content = fileContent.replace(frontmatterRegex, '').trim()
  let frontMatterLines = frontMatterBlock.trim().split('\n')
  let metadata: Partial<Metadata> = {}

  frontMatterLines.forEach((line) => {
    let [key, ...valueArr] = line.split(': ')
    let value = valueArr.join(': ').trim()
    value = value.replace(/^['"](.*)['"]$/, '$1') // Remove quotes
    metadata[key.trim() as keyof Metadata] = value
  })

  return { metadata: metadata as Metadata, content, frontmatter: frontMatterBlock }
}

function getMDXFiles(dir) {
  return fs.readdirSync(dir).filter((file) => /\.mdx?$/.test(file))
}

function readMDXFile(filePath) {
  let rawContent = fs.readFileSync(filePath, 'utf-8')
  return parseFrontmatter(rawContent)
}

function calendarDate(value: string | undefined) {
  const match = value?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?=$|[-T\s])/)
  if (!match) return undefined
  const [, year, month, day] = match
  const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  const parsed = new Date(date)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(date) ? date : undefined
}

function getMDXData(dir) {
  let mdxFiles = getMDXFiles(dir)
  const filesBySlug = new Map<string, string>()
  return mdxFiles.map((file) => {
    let { metadata, content, frontmatter } = readMDXFile(path.join(dir, file))
    // Static hosts decode URL segments before looking up files. Keep reserved
    // delimiters out of the on-disk route name, including the escape marker.
    const stem = path.basename(file, path.extname(file)).normalize('NFC')
    const publishedOn = calendarDate(stem) ?? calendarDate(metadata.publishedAt) ?? calendarDate(metadata.date)
    if (!publishedOn) throw new Error(`Cannot determine publication date for ${file}`)
    const modifiedOn = calendarDate(metadata.last_modified_at) ?? publishedOn
    const slug = stem.replace(/[~%?#\\]/g, (char) => '~' + char.charCodeAt(0).toString(16))
    const previous = filesBySlug.get(slug)
    if (previous) throw new Error(`Duplicate post URL for ${previous} and ${file}`)
    filesBySlug.set(slug, file)

    return {
      metadata,
      frontmatter,
      publishedOn,
      modifiedOn,
      stem,
      slug,
      href: `/blog/${encodeURIComponent(slug)}`,
      format: path.extname(file) === '.mdx' ? 'mdx' : 'md',
      content,
    }
  })
}

export function getBlogPosts() {
  return getMDXData(path.join(process.cwd(), 'app', 'blog', 'posts'))
    .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) || a.slug.localeCompare(b.slug, 'en'))
}

export type PostEdition = { post: ReturnType<typeof getBlogPosts>[number], language: string, isTranslation: boolean }

export function getBlogPostGroups(posts = getBlogPosts()) {
  const groups = new Map<string, PostEdition[]>()

  for (const post of posts) {
    const suffix = post.stem.match(/-([a-z]{2,3})trans$/)
    const originalStem = suffix ? post.stem.slice(0, -suffix[0].length) : post.stem
    const match = originalStem.match(/^(\d{4}-\d{1,2}-\d{1,2})-([a-z]{2,3})-(.+)$/)
    const key = match ? `${match[1]}\0${match[3]}` : originalStem
    const language = suffix?.[1] ?? match?.[2] ?? post.metadata.lang ?? ''
    const version = { post, language, isTranslation: Boolean(suffix) }
    const group = groups.get(key)
    if (group) group.push(version)
    else groups.set(key, [version])
  }

  return Array.from(groups.values(), versions => {
    const originals = versions.filter(version => !version.isTranslation)
    const candidates = originals.length ? originals : versions
    const primary = candidates.find(version => version.language === 'en') ?? candidates[0]
    return { primary, translations: versions.filter(version => version !== primary) }
  })
}

export function getPostEditions(post: ReturnType<typeof getBlogPosts>[number], posts: ReturnType<typeof getBlogPosts>) {
  for (const { primary, translations } of getBlogPostGroups(posts)) {
    if (primary.post.slug === post.slug) return { primary: primary.post, others: translations }
    if (translations.some(version => version.post.slug === post.slug)) {
      return { primary: primary.post, others: [primary, ...translations.filter(version => version.post.slug !== post.slug)] }
    }
  }
  return { primary: post, others: [] }
}

export function getPostByRouteSlug(segment: string, posts = getBlogPosts()) {
  try {
    const slug = decodeURIComponent(segment).normalize('NFC')
    return posts.find((entry) => entry.slug === slug)
  } catch {
    return undefined
  }
}

const displayDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
})

export function formatDate(date: string) {
  return displayDate.format(new Date(date))
}
