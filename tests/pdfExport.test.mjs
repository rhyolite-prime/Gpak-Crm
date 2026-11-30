import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { replaceModernColorFunctions, sanitizePdfFilename } from '../utils/pdfExport.ts'

test('sanitizePdfFilename normalizes unsafe characters and ensures .pdf suffix', () => {
  assert.equal(sanitizePdfFilename('Quotation_Q-2026/001'), 'Quotation_Q-2026_001.pdf')
  assert.equal(sanitizePdfFilename('  Quotation Preview.PDF  '), 'Quotation_Preview.PDF')
  assert.equal(sanitizePdfFilename('   '), 'Quotation.pdf')
})

test('replaceModernColorFunctions converts oklch, oklab, and nested color-mix expressions', () => {
  const seen = []
  const mockResolver = (expr) => {
    seen.push(expr)
    return 'rgb(17, 24, 39)'
  }

  const single = replaceModernColorFunctions('oklch(0.21 0.034 264.665)', mockResolver)
  assert.equal(single, 'rgb(17, 24, 39)')
  assert.deepEqual(seen, ['oklch(0.21 0.034 264.665)'])

  const shadow = replaceModernColorFunctions(
    '0 1px 2px 0 color-mix(in oklab, oklch(0.21 0.034 264.665) 5%, transparent)',
    () => 'rgba(0, 0, 0, 0.05)'
  )
  assert.equal(shadow, '0 1px 2px 0 rgba(0, 0, 0, 0.05)')

  assert.equal(replaceModernColorFunctions('rgb(255, 255, 255)', mockResolver), 'rgb(255, 255, 255)')
})

test('quotation create and detail pages wire Download PDF button to exportElementToPdf', async () => {
  const [detailPage, createPage] = await Promise.all([
    readFile(new URL('../pages/quotations/[id].vue', import.meta.url), 'utf8'),
    readFile(new URL('../pages/quotations/create.vue', import.meta.url), 'utf8'),
  ])

  for (const page of [detailPage, createPage]) {
    assert.match(page, /@click="downloadPDF"/)
    assert.match(page, /exportElementToPdf\(element,/)
    assert.match(page, /getElementById\('quotation-print-area'\)/)
  }
})
