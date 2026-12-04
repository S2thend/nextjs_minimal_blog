import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const defaults = {
  position: 'bottom-right', fontSizeRatio: 0.025, marginRatio: 0.02,
  color: '#ffffff', outlineColor: '#000000', opacity: 0.55,
}

function settings(config) {
  const style = { ...defaults, ...config }
  if (typeof style.text !== 'string' || !style.text.trim()) throw Error('imageWatermark.text must contain text')
  if (!['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center'].includes(style.position))
    throw Error('Invalid imageWatermark.position')
  for (const key of ['color', 'outlineColor']) {
    if (!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(style[key])) throw Error('Use a hex color for imageWatermark.' + key)
  }
  for (const [key, min, max] of [['fontSizeRatio', 0, 1], ['marginRatio', 0, 0.5], ['opacity', 0, 1]]) {
    if (!Number.isFinite(style[key]) || style[key] < min || style[key] > max)
      throw Error('Invalid imageWatermark.' + key)
  }
  if (style.fontSizeRatio === 0 || style.marginRatio === 0.5) throw Error('Watermark must have room to render')
  return style
}

function label(style, x, y, width, height) {
  const center = style.position === 'center'
  const left = style.position.endsWith('left')
  const top = style.position.startsWith('top')
  const pad = Math.min(width * style.marginRatio, height / 4)
  const size = Math.min(width * style.fontSizeRatio, height * 0.7,
    (width - 2 * pad) / Array.from(style.text).length)
  const anchor = center ? 'middle' : left ? 'start' : 'end'
  const tx = x + (center ? width / 2 : left ? pad : width - pad)
  const ty = y + (center ? height / 2 + size * 0.35 : top ? pad + size : height - pad - size * 0.2)
  const text = style.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return `<g opacity="${style.opacity}"><text x="${tx}" y="${ty}" text-anchor="${anchor}" font-family="sans-serif" font-size="${size}" font-weight="600" fill="${style.color}" stroke="${style.outlineColor}" stroke-width="${size * 0.06}" stroke-linejoin="round" paint-order="stroke fill">${text}</text></g>`
}

async function mark(source, destination, style) {
  const bytes = await readFile(source)
  const image = sharp(bytes, { animated: true })
  const meta = await image.metadata()
  if (meta.format === 'svg') {
    const svg = bytes.toString('utf8')
    const root = svg.match(/<svg\b[^>]*>/i)?.[0]
    const box = root?.match(/\bviewBox\s*=\s*["']([^"']+)["']/)?.[1].trim().split(/[\s,]+/).map(Number)
    const bounds = box ?? [0, 0, meta.width, meta.height]
    if (bounds.length !== 4 || !bounds.every(Number.isFinite) || bounds[2] <= 0 || bounds[3] <= 0)
      throw Error('Unsupported SVG viewBox: ' + source)
    const end = svg.lastIndexOf('</svg>')
    const mark = label(style, ...bounds)
    if (end >= 0) await writeFile(destination, svg.slice(0, end) + mark + svg.slice(end))
    else if (root?.endsWith('/>')) await writeFile(destination, svg.replace(root, () => root.slice(0, -2) + '>' + mark + '</svg>'))
    else throw Error('Invalid SVG: ' + source)
    return
  }
  const frames = meta.pages ?? 1
  const width = frames === 1 ? meta.autoOrient.width : meta.width
  const height = frames === 1 ? meta.autoOrient.height : meta.pageHeight
  if (frames === 1) image.autoOrient()
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${label(style, 0, 0, width, height)}</svg>`)
  image.composite([{ input: overlay, tile: frames > 1, gravity: 'northwest' }])
  if (meta.format === 'jpeg') image.jpeg({ quality: 94 })
  if (meta.format === 'webp') image.webp({ quality: 94 })
  await image.toFile(destination)
}

async function processTree(source, destination, style) {
  let count = 0
  await mkdir(destination, { recursive: true })
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const input = path.join(source, entry.name)
    const output = path.join(destination, entry.name)
    if (entry.isDirectory()) count += await processTree(input, output, style)
    else if (entry.isFile() && /\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name)) {
      await mark(input, output, style)
      count++
    }
  }
  return count
}

export async function watermarkExport(config, inlineDir) {
  const style = settings(config)
  let count = 0
  const assets = path.join('public', 'assets')
  if (existsSync('public/watermarked-images')) throw Error('public/watermarked-images is reserved for exported inline images')
  if (existsSync(assets)) count += await processTree(assets, path.join('out', 'assets'), style)
  count += await processTree(inlineDir, path.join('out', 'watermarked-images'), style)
  console.log(`Watermarked ${count} exported images.`)
}
