// Escape time fractals. A view maps pixels to the complex plane: centre (cx, cy) and width in plane units.
export function escape(x0, y0, max, julia = null) {
  let x = julia ? x0 : 0, y = julia ? y0 : 0;
  const kx = julia ? julia[0] : x0, ky = julia ? julia[1] : y0;
  let i = 0, x2 = x * x, y2 = y * y;
  while (x2 + y2 <= 4 && i < max) { y = 2 * x * y + ky; x = x2 - y2 + kx; x2 = x * x; y2 = y * y; i++; }
  return { i, x2y2: x2 + y2 };
}

// Smooth iteration count removes visible bands: n + 1 - log2(log2(|z|)).
export function smooth(x0, y0, max, julia = null) {
  const { i, x2y2 } = escape(x0, y0, max, julia);
  if (i >= max) return max;
  return i + 1 - Math.log2(Math.log2(x2y2) / 2);
}

export const pixelToPlane = (view, px, py, w, h) => ({
  x: view.cx + ((px + 0.5) / w - 0.5) * view.width,
  y: view.cy + ((py + 0.5) / h - 0.5) * view.width * (h / w),
});

// Zoom by factor f while keeping the plane point under the cursor fixed.
export function zoomAt(view, px, py, w, h, f) {
  const p = pixelToPlane(view, px, py, w, h), width = view.width / f;
  return { width, cx: p.x - ((px + 0.5) / w - 0.5) * width, cy: p.y - ((py + 0.5) / h - 0.5) * width * (h / w) };
}

export const PALETTES = {
  ember: [[0, 0, 0], [60, 5, 20], [180, 30, 20], [255, 140, 20], [255, 240, 170]],
  glacier: [[2, 6, 20], [10, 40, 90], [30, 120, 190], [140, 220, 240], [255, 255, 255]],
  orchid: [[10, 0, 25], [70, 10, 110], [190, 40, 160], [255, 140, 190], [255, 230, 240]],
};

export function colour(t, stops) {
  t = ((t % 1) + 1) % 1;
  const f = t * (stops.length - 1), i = Math.floor(f), k = f - i, a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)];
  return a.map((v, j) => Math.round(v + (b[j] - v) * k));
}

export function render(view, w, h, { max = 200, palette = PALETTES.ember, julia = null } = {}) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const p = pixelToPlane(view, px, py, w, h), s = smooth(p.x, p.y, max, julia), o = (py * w + px) * 4;
    const c = s >= max ? [0, 0, 0] : colour(Math.sqrt(s / max) * 3 % 1, palette);
    data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255;
  }
  return data;
}
