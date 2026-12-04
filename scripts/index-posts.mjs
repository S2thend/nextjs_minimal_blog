import { readdir, readFile, rm } from 'node:fs/promises'
import { createIndex, close } from 'pagefind'

// A single Chinese-segmented index also matches English terms in bilingual posts.
try {
  const { index, errors } = await createIndex({ forceLanguage: 'zh' })
  if (!index || errors.length) throw new Error(errors.join('\n'))
  const pages = (await readdir('out/blog')).filter(name => name.endsWith('.html'))
  for (const name of pages) {
    const content = await readFile(`out/blog/${name}`, 'utf8')
    if (!content.includes('data-pagefind-body')) throw new Error(`Missing article in ${name}`)
    const url = '/blog/' + encodeURIComponent(name.slice(0, -5).normalize('NFC'))
    const result = await index.addHTMLFile({ url, content })
    if (result.errors.length) throw new Error(`${name}: ${result.errors.join('\n')}`)
  }

  // The export serves the first copy; next dev serves the second.
  for (const outputPath of ['out/pagefind', 'public/pagefind']) {
    // Drop fragments from articles removed since the previous export.
    await rm(outputPath, { recursive: true, force: true })
    const result = await index.writeFiles({ outputPath })
    if (result.errors.length) throw new Error(result.errors.join('\n'))
  }
  console.log(`Indexed ${pages.length} blog posts for search.`)
} finally {
  await close()
}
