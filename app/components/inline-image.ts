import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

// The export process owns this temporary directory. Development keeps data URLs.
export function exportImageSource<T>(src: T): T | string {
  const directory = process.env.BLOG_INLINE_IMAGE_DIR
  if (!directory || typeof src !== 'string' || !src.startsWith('data:image/')) return src
  const match = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,([a-z0-9+/=\s]+)$/i.exec(src)
  if (!match) return src

  const bytes = Buffer.from(match[2], 'base64')
  const format = match[1].toLowerCase()
  const extension = format === 'svg+xml' ? 'svg' : format
  const filename = createHash('sha256').update(bytes).digest('hex') + '.' + extension
  try {
    writeFileSync(join(directory, filename), bytes, { flag: 'wx' })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
  }
  return '/watermarked-images/' + filename
}
