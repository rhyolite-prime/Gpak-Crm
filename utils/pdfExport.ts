const MODERN_COLOR_FN_RE = /(?:oklch|oklab|lab|lch|color-mix|color)\(/gi;
const HAS_MODERN_COLOR_RE = /(?:oklch|oklab|lab|lch|color-mix|color)\(/i;

const COLOR_CSS_PROPERTIES = [
  'color',
  'background-color',
  'background-image',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'outline-color',
  'text-decoration-color',
  '-webkit-text-stroke-color',
  'box-shadow',
  'text-shadow',
  'fill',
  'stroke',
] as const;

let sharedColorCanvas: HTMLCanvasElement | null = null;

/**
 * Resolves any CSS color expression (including oklch/oklab/color-mix) to rgb/rgba via a 1x1 canvas.
 */
function resolveCssColorWithCanvas(expr: string): string {
  if (typeof document === 'undefined') return expr;
  if (!sharedColorCanvas) {
    sharedColorCanvas = document.createElement('canvas');
    sharedColorCanvas.width = 1;
    sharedColorCanvas.height = 1;
  }
  const ctx = sharedColorCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 'rgb(0, 0, 0)';

  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0)';
  ctx.fillStyle = expr;
  ctx.fillRect(0, 0, 1, 1);

  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a === 0) return 'rgba(0, 0, 0, 0)';
  if (a === 255) return `rgb(${r}, ${g}, ${b})`;
  return `rgba(${r}, ${g}, ${b}, ${Number((a / 255).toFixed(4))})`;
}

/**
 * Replaces modern CSS color functions (oklch, oklab, color-mix, etc.) with standard rgb/rgba strings.
 */
export function replaceModernColorFunctions(
  value: string,
  resolver: (expr: string) => string = resolveCssColorWithCanvas
): string {
  if (!value || !HAS_MODERN_COLOR_RE.test(value)) return value;

  let result = '';
  let cursor = 0;
  MODERN_COLOR_FN_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = MODERN_COLOR_FN_RE.exec(value)) !== null) {
    const start = match.index;
    const prevChar = start > 0 ? value[start - 1] : '';
    if (/[a-zA-Z0-9_-]/.test(prevChar)) {
      continue;
    }

    const openParenIdx = start + match[0].length - 1;
    let depth = 1;
    let idx = openParenIdx + 1;
    while (idx < value.length && depth > 0) {
      if (value[idx] === '(') depth++;
      else if (value[idx] === ')') depth--;
      idx++;
    }

    if (depth !== 0) continue;

    result += value.slice(cursor, start);
    result += resolver(value.slice(start, idx));
    cursor = idx;
    MODERN_COLOR_FN_RE.lastIndex = cursor;
  }

  result += value.slice(cursor);
  return result;
}

/**
 * Sanitizes a quotation PDF filename and ensures it ends with .pdf.
 */
export function sanitizePdfFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '_');
  const base = cleaned || 'Quotation';
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

/**
 * Waits for all images inside the target element to finish loading before rasterizing to canvas.
 */
export async function waitForImages(element: HTMLElement, timeoutMs = 10000): Promise<void> {
  const imgs = Array.from(element.querySelectorAll('img'));
  if (imgs.length === 0) return;

  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const timer = window.setTimeout(() => {
            cleanup();
            resolve();
          }, timeoutMs);
          const done = () => {
            cleanup();
            resolve();
          };
          const cleanup = () => {
            window.clearTimeout(timer);
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        })
    )
  );
}

/**
 * Normalizes Tailwind v4 modern color functions into rgb/rgba inline styles inside html2canvas's cloned DOM
 * and strips screen-only preview borders/shadows so A4 pagination matches print output cleanly.
 */
export function normalizeElementColorsForHtml2Canvas(clonedDoc: Document, clonedRoot: HTMLElement): void {
  const win = clonedDoc.defaultView || window;

  clonedDoc.documentElement.style.setProperty('background-color', '#ffffff', 'important');
  clonedDoc.documentElement.style.setProperty('color', '#111827', 'important');
  clonedDoc.body.style.setProperty('background-color', '#ffffff', 'important');
  clonedDoc.body.style.setProperty('color', '#111827', 'important');

  const printArea =
    clonedRoot.id === 'quotation-print-area'
      ? clonedRoot
      : (clonedRoot.querySelector('#quotation-print-area') as HTMLElement | null);

  if (printArea) {
    printArea.style.setProperty('margin-top', '0', 'important');
    printArea.style.setProperty('border', 'none', 'important');
    printArea.style.setProperty('box-shadow', 'none', 'important');
    printArea.style.setProperty('min-height', 'auto', 'important');
    printArea.style.setProperty('width', '210mm', 'important');
    printArea.style.setProperty('box-sizing', 'border-box', 'important');
    printArea.style.setProperty('background-color', '#ffffff', 'important');
  }

  const elements: Element[] = [clonedRoot, ...Array.from(clonedRoot.querySelectorAll('*'))];
  for (const el of elements) {
    if (!('style' in el)) continue;
    const styledEl = el as HTMLElement;
    const computed = win.getComputedStyle(styledEl);
    for (const prop of COLOR_CSS_PROPERTIES) {
      const value = computed.getPropertyValue(prop);
      if (value && HAS_MODERN_COLOR_RE.test(value)) {
        styledEl.style.setProperty(prop, replaceModernColorFunctions(value), 'important');
      }
    }
  }
}

/**
 * Exports a quotation DOM element to a portrait A4 PDF file using html2pdf.js.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  options: { filename: string }
): Promise<void> {
  if (typeof window === 'undefined') return;

  await waitForImages(element);

  const mod: any = await import('html2pdf.js');
  const html2pdf =
    typeof mod?.default === 'function'
      ? mod.default
      : typeof mod?.default?.default === 'function'
        ? mod.default.default
        : mod;

  if (typeof html2pdf !== 'function') {
    throw new Error('PDF generator failed to initialize.');
  }

  const opt = {
    margin: 0,
    filename: sanitizePdfFilename(options.filename),
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc: Document, clonedEl: HTMLElement) => {
        normalizeElementColorsForHtml2Canvas(clonedDoc, clonedEl);
      },
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['css', 'legacy'] },
  };

  await html2pdf().from(element).set(opt).save();
}
