// Read design tokens (CSS custom properties from assets/css/tokens.css) at runtime, for places CSS can't reach:
// SVG/canvas drawing and the self-contained report document. Each call carries a fallback so nothing breaks
// if a stylesheet fails to load.
export function token(name, fallback = '') {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
    return v || fallback;
  } catch (e) {
    return fallback;
  }
}
