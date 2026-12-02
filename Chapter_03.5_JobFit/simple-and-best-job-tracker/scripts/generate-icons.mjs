import { chromium } from '@playwright/test'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const outDir = join(root, 'public', 'icons')
mkdirSync(outDir, { recursive: true })

const svg = readFileSync(join(root, 'public', 'favicon.svg'), 'utf8')
const maskableSvg = svg.replace(
  'rx="96"',
  'rx="0"',
)

async function main() {
  const browser = await chromium.launch()
  const page = await browser.newPage()

  async function render(source, size, file) {
    const html = `<!doctype html><html><head><style>
      html,body{margin:0;padding:0;background:transparent}
      svg{display:block}
    </style></head><body>${source.replace(
      'width="512" height="512"',
      `width="${size}" height="${size}"`,
    )}</body></html>`
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(html)
    await page.screenshot({
      path: join(outDir, file),
      omitBackground: true,
      clip: { x: 0, y: 0, width: size, height: size },
    })
    console.log(`wrote ${file}`)
  }

  await render(svg, 192, 'icon-192.png')
  await render(svg, 512, 'icon-512.png')
  await render(maskableSvg, 512, 'icon-maskable-512.png')
  await render(svg, 180, 'apple-touch-icon.png')

  await browser.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
