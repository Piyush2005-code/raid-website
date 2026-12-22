/**
 * Draws a seamless, tileable circuit board on two canvases:
 *   mask: how much copper is at a pixel
 *   data: R = position along the trace (0 to 1), G = a random id for the trace
 * The shader uses `data` to send light pulses down each trace.
 */
export const TILE_CSS = 1536; // CSS pixels covered by one tile
const SIZE = 2048;
const CELLS = 96;
const CELL = SIZE / CELLS;

const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

const createRandom = (seed) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

const wrap = (n) => ((n % CELLS) + CELLS) % CELLS;

/** Buses of parallel traces that only ever bend by 45 degrees. */
function routeTraces(random) {
  const taken = new Uint8Array(CELLS * CELLS);
  const isFree = (x, y) => !taken[wrap(y) * CELLS + wrap(x)];
  const traces = [];

  for (let attempt = 0; attempt < 1500; attempt++) {
    const main = Math.floor(random() * 8);
    const across = DIRS[(main + 2) % 8];
    const lanes = 1 + Math.floor(random() * 5);
    const x0 = Math.floor(random() * CELLS);
    const y0 = Math.floor(random() * CELLS);

    // One shared route per bus keeps its lanes parallel.
    const route = [];
    let bend = 0;
    const length = 8 + Math.floor(random() * 30);
    while (route.length < length) {
      const run = 2 + Math.floor(random() * 8);
      for (let i = 0; i < run; i++) route.push(DIRS[(main + bend + 8) % 8]);
      bend = bend === 0 ? (random() < 0.5 ? 1 : -1) : 0;
    }

    for (let lane = 0; lane < lanes; lane++) {
      let x = x0 + across[0] * lane;
      let y = y0 + across[1] * lane;
      if (!isFree(x, y)) continue;
      const points = [[x, y]];
      const own = [[x, y]];
      const laneLength = route.length - Math.floor(random() * 5);
      for (let i = 0; i < laneLength; i++) {
        const [dx, dy] = route[i];
        const crossesDiagonal = dx && dy && !isFree(x + dx, y) && !isFree(x, y + dy);
        if (!isFree(x + dx, y + dy) || crossesDiagonal) break;
        x += dx;
        y += dy;
        points.push([x, y]);
        own.push([x, y]);
      }
      if (points.length < 5) continue;
      own.forEach(([px, py]) => { taken[wrap(py) * CELLS + wrap(px)] = 1; });
      traces.push({ points, id: random(), pad: random() });
    }
  }
  return traces;
}

const makeCanvas = () => {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return [canvas, ctx];
};

export function createCircuitTextures() {
  const random = createRandom(20260);
  const [mask, m] = makeCanvas();
  const [data, d] = makeCanvas();

  for (const { points, id, pad } of routeTraces(random)) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    // Repeat a trace on the far side when it runs off an edge, so tiles join up.
    const shifts = (values) => [0, ...(Math.min(...values) < 1 ? [SIZE] : []), ...(Math.max(...values) > CELLS - 2 ? [-SIZE] : [])];
    const green = Math.round(id * 255);

    for (const sx of shifts(xs)) {
      for (const sy of shifts(ys)) {
        const at = ([x, y]) => [(x + 0.5) * CELL + sx, (y + 0.5) * CELL + sy];

        m.strokeStyle = '#fff';
        m.lineWidth = id > 0.86 ? 3.4 : 1.9;
        m.beginPath();
        points.forEach((p, i) => (i ? m.lineTo(...at(p)) : m.moveTo(...at(p))));
        m.stroke();

        d.lineWidth = 12;
        for (let i = 1; i < points.length; i++) {
          const a = at(points[i - 1]);
          const b = at(points[i]);
          const gradient = d.createLinearGradient(...a, ...b);
          const tone = (n) => `rgb(${Math.round((n / (points.length - 1)) * 255)},${green},0)`;
          gradient.addColorStop(0, tone(i - 1));
          gradient.addColorStop(1, tone(i));
          d.strokeStyle = gradient;
          d.beginPath();
          d.moveTo(...a);
          d.lineTo(...b);
          d.stroke();
        }

        // Trace ends: ring, solid diamond, or nothing.
        const [ex, ey] = at(points[points.length - 1]);
        if (pad < 0.45) {
          m.fillStyle = '#000';
          m.lineWidth = 2;
          m.beginPath();
          m.arc(ex, ey, 5.5, 0, Math.PI * 2);
          m.fill();
          m.stroke();
        } else if (pad < 0.75) {
          m.fillStyle = '#fff';
          m.beginPath();
          m.moveTo(ex, ey - 7);
          m.lineTo(ex + 7, ey);
          m.lineTo(ex, ey + 7);
          m.lineTo(ex - 7, ey);
          m.fill();
        }
      }
    }
  }
  return { mask, data };
}
