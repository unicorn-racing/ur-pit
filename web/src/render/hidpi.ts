/** Shared HiDPI canvas helpers: backing store at device pixel ratio, crisp 1px lines, bundled font stacks. */

/** Same stacks as --sans / --mono in styles.css (the @font-face fonts are bundled). */
export const SANS = "'Inter', 'Pretendard', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
export const MONO = "'JetBrains Mono', 'Pretendard', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";

/** Canvas font shorthand, e.g. font('600 11px', MONO). */
export const font = (spec: string, family: string = MONO) => `${spec} ${family}`;

// Device pixel ratio is used as is up to 3 (Retina = 2, high-end phones = 3). Above that, or when the
// backing store would exceed MAX_PIXELS (~16 MP, a 4K canvas at 2x), it is reduced to keep draw cost and
// GPU memory bounded; the 1-CSS-px sharpness gain beyond 3x is not visible anyway.
const MAX_DPR = 3;
const MAX_PIXELS = 16e6;

export function pixelRatio(cssW: number, cssH: number): number {
  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  if (cssW * cssH * dpr * dpr > MAX_PIXELS) dpr = Math.max(1, Math.sqrt(MAX_PIXELS / (cssW * cssH)));
  return dpr;
}

/** Size the backing store to the CSS size x DPR and set the transform so callers draw in CSS px. */
export function fitCanvas(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number } | null {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w === 0 || h === 0) return null;
  const dpr = pixelRatio(w, h);
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  return { ctx, w, h, dpr };
}

/** Snap a CSS-px coordinate so a 1 device-px (odd width) line covers whole device pixels. */
export function snap(v: number, dpr: number, widthCss = 1): number {
  const dev = widthCss * dpr;
  const odd = Math.round(dev) % 2 === 1;
  const d = v * dpr;
  return (odd ? Math.floor(d) + 0.5 : Math.round(d)) / dpr;
}
