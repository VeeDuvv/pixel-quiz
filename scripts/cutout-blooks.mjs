/**
 * Flood-fill near-black edge backgrounds to transparency for public/blooks/*.png
 * Run: node scripts/cutout-blooks.mjs
 */
import fs from 'fs'
import path from 'path'
import { PNG } from 'pngjs'

const DIR = 'public/blooks'

function loadPng(file) {
  return new Promise((resolve, reject) => {
    fs.createReadStream(file)
      .pipe(new PNG())
      .on('parsed', function () {
        resolve(this)
      })
      .on('error', reject)
  })
}

function savePng(png, file) {
  return new Promise((resolve, reject) => {
    png.pack().pipe(fs.createWriteStream(file)).on('finish', resolve).on('error', reject)
  })
}

function isBg(r, g, b, a) {
  if (a < 8) return true
  return r <= 18 && g <= 18 && b <= 18
}

async function cutout(file) {
  const png = await loadPng(file)
  const { width, height, data } = png
  const n = width * height
  const bg = new Uint8Array(n)
  const qx = new Int32Array(n)
  const qy = new Int32Array(n)
  let qh = 0
  let qt = 0
  const push = (x, y) => {
    const i = y * width + x
    if (bg[i]) return
    const o = i * 4
    if (!isBg(data[o], data[o + 1], data[o + 2], data[o + 3])) return
    bg[i] = 1
    qx[qt] = x
    qy[qt] = y
    qt++
  }
  for (let x = 0; x < width; x++) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    push(0, y)
    push(width - 1, y)
  }
  while (qh < qt) {
    const x = qx[qh]
    const y = qy[qh]
    qh++
    if (x > 0) push(x - 1, y)
    if (x + 1 < width) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y + 1 < height) push(x, y + 1)
  }
  let cleared = 0
  for (let i = 0; i < n; i++) {
    if (!bg[i]) continue
    const o = i * 4
    if (data[o + 3] === 0) continue
    data[o + 3] = 0
    cleared++
  }
  if (cleared > 0) await savePng(png, file)
  return cleared
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.png'))
let touched = 0
let total = 0
for (const f of files) {
  const c = await cutout(path.join(DIR, f))
  if (c > 0) {
    touched++
    total += c
  }
}
console.log(`cutout done: ${touched}/${files.length} files, ${total} pixels cleared`)
