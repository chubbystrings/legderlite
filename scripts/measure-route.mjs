import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const BUDGET_BYTES = 170 * 1024
const MANIFEST_PATH = resolve(process.cwd(), '.nuxt/dist/server/client.manifest.mjs')
const BUILD_DIR = resolve(process.cwd(), '.output/public/_nuxt')

if (!existsSync(MANIFEST_PATH)) {
  console.error('Run npm run build first')
  process.exit(1)
}

const manifestModule = await import(pathToFileURL(MANIFEST_PATH).href)
const manifest = manifestModule?.default

if (!manifest || typeof manifest !== 'object') {
  console.error('Run npm run build first')
  process.exit(1)
}

const entries = Object.entries(manifest)
const entryChunk = entries.find(([, chunk]) => chunk && chunk.isEntry === true)?.[1]
const reportChunk = entries.find(([key]) => key.includes('pages/reports.vue'))?.[1]

if (!entryChunk || !reportChunk) {
  console.error('Could not find entry chunk or pages/reports.vue chunk in client manifest.')
  process.exit(1)
}

const visitedChunks = new Set()
const jsFiles = new Set()

function collectChunk(chunk) {
  if (!chunk || typeof chunk !== 'object' || visitedChunks.has(chunk)) {
    return
  }
  visitedChunks.add(chunk)

  if (typeof chunk.file === 'string' && chunk.file.endsWith('.js')) {
    jsFiles.add(chunk.file)
  }

  if (Array.isArray(chunk.imports)) {
    for (const importKey of chunk.imports) {
      const importedChunk = manifest[importKey]
      if (importedChunk) {
        collectChunk(importedChunk)
      } else if (typeof importKey === 'string' && importKey.endsWith('.js')) {
        jsFiles.add(importKey)
      }
    }
  }
}

collectChunk(entryChunk)
collectChunk(reportChunk)

const rows = Array.from(jsFiles)
  .map((file) => {
    const fullPath = resolve(BUILD_DIR, file)
    const rawBuffer = readFileSync(fullPath)
    const gzipBuffer = gzipSync(rawBuffer, { level: 9 })

    return {
      file,
      rawBytes: rawBuffer.length,
      gzipBytes: gzipBuffer.length,
      rawKb: (rawBuffer.length / 1024).toFixed(2),
      gzipKb: (gzipBuffer.length / 1024).toFixed(2),
    }
  })
  .sort((a, b) => b.gzipBytes - a.gzipBytes)

const totalGzipBytes = rows.reduce((sum, row) => sum + row.gzipBytes, 0)
const totalRawBytes = rows.reduce((sum, row) => sum + row.rawBytes, 0)

console.table(
  rows.map(({ file, gzipKb, rawKb }) => ({
    file,
    'gzip kB': gzipKb,
    'raw kB': rawKb,
  }))
)

console.log(
  `Total: ${(totalGzipBytes / 1024).toFixed(2)} kB gzip (${(totalRawBytes / 1024).toFixed(2)} kB raw)`
)
console.log(`Budget: ${(BUDGET_BYTES / 1024).toFixed(2)} kB gzip (${BUDGET_BYTES} bytes)`)

if (totalGzipBytes > BUDGET_BYTES) {
  console.error(
    `FAIL: Initial JS bundle (${totalGzipBytes} bytes gzip) exceeds budget (${BUDGET_BYTES} bytes gzip).`
  )
  process.exit(1)
}

console.log(
  `PASS: Initial JS bundle (${totalGzipBytes} bytes gzip) is within budget (${BUDGET_BYTES} bytes gzip).`
)
