import fs from 'fs'
import path from 'path'

type Metadata = {
  title: string
  publishedAt: string
  date: string
  summary: string
  image?: string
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

  return { metadata: metadata as Metadata, content }
}

function getMDXFiles(dir) {
  return fs.readdirSync(dir).filter((file) => /\.mdx?$/.test(file))
}

function readMDXFile(filePath) {
  let rawContent = fs.readFileSync(filePath, 'utf-8')
  return parseFrontmatter(rawContent)
}

function getMDXData(dir) {
  let mdxFiles = getMDXFiles(dir)
  const filesBySlug = new Map<string, string>()
  return mdxFiles.map((file) => {
    let { metadata, content } = readMDXFile(path.join(dir, file))
    // Static hosts decode URL segments before looking up files. Keep reserved
    // delimiters out of the on-disk route name, including the escape marker.
    const stem = path.basename(file, path.extname(file)).normalize('NFC')
    const slug = stem.replace(/[~%?#\\]/g, (char) => '~' + char.charCodeAt(0).toString(16))
    const previous = filesBySlug.get(slug)
    if (previous) throw new Error(`Duplicate post URL for ${previous} and ${file}`)
    filesBySlug.set(slug, file)

    return {
      metadata,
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
}

export function getPostByRouteSlug(segment: string, posts = getBlogPosts()) {
  try {
    const slug = decodeURIComponent(segment).normalize('NFC')
    return posts.find((entry) => entry.slug === slug)
  } catch {
    return undefined
  }
}

export function formatDate(date: string, includeRelative = false) {
  let currentDate = new Date()
  if (!date.includes('T')) {
    date = `${date}T00:00:00`
  }
  let targetDate = new Date(date)

  let yearsAgo = currentDate.getFullYear() - targetDate.getFullYear()
  let monthsAgo = currentDate.getMonth() - targetDate.getMonth()
  let daysAgo = currentDate.getDate() - targetDate.getDate()

  let formattedDate = ''

  if (yearsAgo > 0) {
    formattedDate = `${yearsAgo}y ago`
  } else if (monthsAgo > 0) {
    formattedDate = `${monthsAgo}mo ago`
  } else if (daysAgo > 0) {
    formattedDate = `${daysAgo}d ago`
  } else {
    formattedDate = 'Today'
  }

  let fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  if (!includeRelative) {
    return fullDate
  }

  return `${fullDate} (${formattedDate})`
}
