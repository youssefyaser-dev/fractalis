import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escape, smooth, pixelToPlane, zoomAt, colour, PALETTES, render } from '../src/fractal.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);

test('points inside the Mandelbrot set never escape', () => {
  for (const [x, y] of [[0, 0], [-1, 0], [0.25, 0], [-0.1, 0.1], [-0.5, 0.5]]) assert.equal(escape(x, y, 500).i, 500);
});

test('points outside escape quickly', () => {
  assert.equal(escape(2, 2, 100).i, 1);
  assert.equal(escape(1, 0, 100).i, 3); // 0, 1, 2, 5
  assert.ok(escape(0.3, 0.6, 200).i < 30);
});

test('the real axis boundary is -2 to 0.25', () => {
  assert.equal(escape(-2, 0, 300).i, 300);
  assert.ok(escape(-2.01, 0, 300).i < 300);
  assert.ok(escape(0.26, 0, 300).i < 300);
});

test('smooth count is continuous and capped', () => {
  assert.equal(smooth(0, 0, 100), 100);
  const a = smooth(0.3, 0.5, 200), b = smooth(0.3001, 0.5, 200);
  assert.ok(Math.abs(a - b) < 0.5);
  assert.ok(smooth(1, 0, 100) > 2 && smooth(1, 0, 100) < 4);
});

test('julia sets use the constant and start from the pixel', () => {
  assert.equal(escape(0, 0, 100, [0, 0]).i, 100);
  assert.equal(escape(2, 0, 100, [0, 0]).i, 1);
  assert.equal(escape(0, 0, 100, [0.5, 0.5]).i > 1, true);
});

test('pixel mapping hits the centre and keeps aspect ratio', () => {
  const v = { cx: -0.5, cy: 0, width: 4 };
  const c = pixelToPlane(v, 49.5, 29.5, 100, 60);
  near(c.x, -0.5); near(c.y, 0);
  const a = pixelToPlane(v, 0.5, 0.5, 100, 60), b = pixelToPlane(v, 99.5, 59.5, 100, 60);
  near(b.x - a.x, 4 * 0.99); near(b.y - a.y, 4 * (59 / 60) * 0.6);
});

test('zoomAt keeps the point under the cursor fixed', () => {
  const v = { cx: -0.5, cy: 0, width: 3 };
  const before = pixelToPlane(v, 70, 20, 200, 120);
  const z = zoomAt(v, 70, 20, 200, 120, 4);
  near(z.width, 0.75);
  const after = pixelToPlane(z, 70, 20, 200, 120);
  near(after.x, before.x); near(after.y, before.y);
});

test('colour interpolates between stops and wraps', () => {
  const s = PALETTES.ember;
  assert.deepEqual(colour(0, s), s[0]);
  assert.deepEqual(colour(1, s), s[0]);
  assert.deepEqual(colour(0.25, s), s[1]);
  assert.deepEqual(colour(0.375, s), colour(0.375 + 1, s));
  assert.equal(colour(0.1, s).length, 3);
});

test('render output has the right size and a black interior', () => {
  const px = render({ cx: -0.5, cy: 0, width: 3 }, 30, 20, { max: 60 });
  assert.equal(px.length, 30 * 20 * 4);
  const mid = (10 * 30 + 17) * 4; // plane x near -0.1 at the centre row
  assert.deepEqual([px[mid], px[mid + 1], px[mid + 2], px[mid + 3]], [0, 0, 0, 255]);
  assert.ok(px[3] === 255);
});

test('render is deterministic', () => {
  const v = { cx: -0.7, cy: 0.1, width: 0.5 };
  assert.deepEqual(render(v, 12, 8, { max: 80 }), render(v, 12, 8, { max: 80 }));
});
