import { render, zoomAt, pixelToPlane, PALETTES } from './src/fractal.js';

const $ = (id) => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d'), W = 720, H = 460;
const HOME = { cx: -0.6, cy: 0, width: 3.2 }, JULIAS = { 'Dendrite': [0, 1], 'Rabbit': [-0.123, 0.745], 'Spiral': [-0.7269, 0.1889], 'Dust': [0.285, 0.01] };
let view = { ...HOME }, mode = 'm';
$('jc').innerHTML = Object.keys(JULIAS).map((k) => `<option>${k}</option>`).join('');
function draw() {
  $('it').textContent = $('max').value;
  const t = performance.now(), julia = mode === 'j' ? JULIAS[$('jc').value] : null;
  ctx.putImageData(new ImageData(render(view, W, H, { max: +$('max').value, palette: PALETTES[$('pal').value], julia }), W, H), 0, 0);
  $('stat').textContent = `centre ${view.cx.toPrecision(8)}, ${view.cy.toPrecision(8)}  zoom x${(HOME.width / view.width).toFixed(1)}  ${Math.round(performance.now() - t)} ms`;
  window.__done = true;
}
const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
cv.onclick = (e) => { const [x, y] = at(e); view = zoomAt(view, x, y, W, H, 3); draw(); };
cv.onwheel = (e) => { e.preventDefault(); const [x, y] = at(e); view = zoomAt(view, x, y, W, H, e.deltaY < 0 ? 1.6 : 1 / 1.6); draw(); };
$('out').onclick = () => { view = zoomAt(view, W / 2, H / 2, W, H, 1 / 3); draw(); };
$('reset').onclick = () => { view = mode === 'j' ? { cx: 0, cy: 0, width: 3.4 } : { ...HOME }; draw(); };
const setMode = (m) => { mode = m; $('m').classList.toggle('on', m === 'm'); $('j').classList.toggle('on', m === 'j'); $('jc').hidden = m !== 'j'; view = m === 'j' ? { cx: 0, cy: 0, width: 3.4 } : { ...HOME }; draw(); };
$('m').onclick = () => setMode('m'); $('j').onclick = () => setMode('j');
$('jc').onchange = draw; $('pal').onchange = draw; $('max').oninput = draw;
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
window.__go = (cx, cy, width, max) => { view = { cx, cy, width }; $('max').value = max; draw(); };
draw(); window.__ready = true;
