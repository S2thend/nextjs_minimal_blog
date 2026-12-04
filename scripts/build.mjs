import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { createJiti } from 'jiti'

const { imageWatermark } = await createJiti(import.meta.url).import('../blog.config.ts')
const require = createRequire(import.meta.url)
const env = { ...process.env }
delete env.BLOG_INLINE_IMAGE_DIR
let inlineDir
try {
  if (imageWatermark != null) {
    inlineDir = await mkdtemp(join(tmpdir(), 'blog-inline-'))
    env.BLOG_INLINE_IMAGE_DIR = inlineDir
  }
  const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'build', ...process.argv.slice(2)], {
    stdio: 'inherit', env,
  })
  const exitCode = await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('exit', (code) => resolve(code ?? 1))
  })
  if (exitCode !== 0) process.exitCode = exitCode
  else if (inlineDir) {
    const { watermarkExport } = await import('./watermark.mjs')
    await watermarkExport(imageWatermark, inlineDir)
  }
} finally {
  if (inlineDir) await rm(inlineDir, { recursive: true, force: true })
}
