import React, { useEffect, useRef, useState } from "react";
import { createNetwork, LAYERS, SHAPES } from "../../spark/network";

const POINTS = 160;
const GRID = 65; // the network is asked about GRID x GRID places on the board...
const SHEET = 288; // ...and its answers are blended into a SHEET x SHEET picture
const STEPS_PER_SECOND = 75;
const MAX_STEPS = 1400;
const MAX_POINTS = 400;

const CORE = [47, 224, 245];
const EMBER = [255, 107, 61];
const SAND = [255, 211, 161];
const INK = [5, 9, 15];
const rgb = (color, alpha = 1) => `rgba(${color.join()}, ${alpha})`;

/* ── Network drawing ── */
const COLUMNS = [34, 196, 358, 506];
const HEIGHT = 440;
const nodeY = (layer, i) => HEIGHT / 2 + (i - (LAYERS[layer] - 1) / 2) * (layer === 0 ? 150 : 51);

const nodes = LAYERS.slice(0, 3).flatMap((count, layer) =>
  Array.from({ length: count }, (_, i) => ({ layer, i, x: COLUMNS[layer], y: nodeY(layer, i) })));

// Same order as the weights: every unit's incoming wires in turn.
const wires = LAYERS.slice(1).flatMap((count, l) =>
  Array.from({ length: count }, (_, o) =>
    Array.from({ length: LAYERS[l] }, (_, i) => {
      const x1 = COLUMNS[l];
      const x2 = l === 2 ? 470 : COLUMNS[l + 1]; // stop at the spark's edge
      return {
        layer: l,
        weight: o * (LAYERS[l] + 1) + i,
        d: `M${x1} ${nodeY(l, i)}H${x1 + 26}L${x2 - 26} ${nodeY(l + 1, o)}H${x2}`,
      };
    })).flat());

const diamond = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
};

const guesses = new Float32Array(GRID * GRID);

function paintSheet(image, network) {
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      guesses[row * GRID + col] = network.predict((col / (GRID - 1)) * 2 - 1, (row / (GRID - 1)) * 2 - 1);
    }
  }
  const { data } = image;
  const scale = (GRID - 1) / SHEET;
  let at = 0;
  for (let y = 0; y < SHEET; y++) {
    const row = Math.floor(y * scale);
    const down = y * scale - row;
    for (let x = 0; x < SHEET; x++) {
      const col = Math.floor(x * scale);
      const across = x * scale - col;
      const i = row * GRID + col;
      const top = guesses[i] + (guesses[i + 1] - guesses[i]) * across;
      const bottom = guesses[i + GRID] + (guesses[i + GRID + 1] - guesses[i + GRID]) * across;
      const guess = top + (bottom - top) * down;
      const sure = Math.abs(guess);
      const color = guess > 0 ? CORE : EMBER;
      const line = Math.max(0, 1 - sure / 0.16) * 0.7;
      const tone = 0.06 + sure * 0.4;
      for (let c = 0; c < 3; c++) {
        const base = INK[c] + (color[c] - INK[c]) * tone;
        data[at + c] = base + (SAND[c] - base) * line;
      }
      data[at + 3] = 255;
      at += 4;
    }
  }
}

export function TrainTheSpark() {
  const sectionRef = useRef(null);
  const boardRef = useRef(null);
  const wireRefs = useRef([]);
  const nodeRefs = useRef([]);
  const scoreRef = useRef(null);
  const model = useRef(null);
  if (!model.current) {
    model.current = { network: createNetwork(), points: SHAPES.Spiral(POINTS, Math.random), solved: false, limit: MAX_STEPS };
  }
  const [shape, setShape] = useState("Spiral");
  const [label, setLabel] = useState(1);

  const restart = (points) => {
    Object.assign(model.current, { network: createNetwork(), points, solved: false, limit: MAX_STEPS });
  };

  useEffect(() => {
    const canvas = boardRef.current;
    const ctx = canvas.getContext("2d");
    const sheet = document.createElement("canvas");
    sheet.width = SHEET;
    sheet.height = SHEET;
    const sheetCtx = sheet.getContext("2d");
    const image = sheetCtx.createImageData(SHEET, SHEET);
    let frame = 0;
    let last = 0;
    let owed = 0;
    let score = 0;
    let size = 0;
    let wiredAt = 0; // redrawing the wires is slow, so they update about 15 times a second
    let painted = null; // the network and step count last drawn on the sheet

    const resize = () => {
      size = canvas.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = canvas.width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time) => {
      const m = model.current;
      const { network, points } = m;
      const { steps } = network;
      if (!painted || painted.network !== network || painted.steps !== steps) {
        paintSheet(image, network);
        sheetCtx.putImageData(image, 0, 0);
        painted = { network, steps };
        scoreRef.current.textContent = points.length
          ? `${Math.round(score * 100)}% right after ${steps} steps`
          : "Click or tap the board to add points";
      }

      const updateNetwork = time - wiredAt > 64;
      if (updateNetwork) {
        wiredAt = time;
        wires.forEach((wire, i) => {
          const weight = network.layers[wire.layer].weights[wire.weight];
          const strength = Math.min(Math.abs(weight) / 1.8, 1);
          const element = wireRefs.current[i];
          element.style.stroke = rgb(weight > 0 ? CORE : EMBER, 0.1 + strength * 0.8);
          element.style.strokeWidth = 0.6 + strength * 3.2;
        });
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sheet, 0, 0, size, size);

      const r = Math.max(4, size / 90);
      ctx.lineWidth = 1.5;
      for (const point of points) {
        diamond(ctx, ((point.x + 1) / 2) * size, ((point.y + 1) / 2) * size, r);
        ctx.fillStyle = rgb(point.label > 0 ? [148, 243, 255] : [255, 158, 120]);
        ctx.strokeStyle = rgb(INK, 0.9);
        ctx.stroke();
        ctx.fill();
      }

      // Send one point through the network: the cursor's, or one that wanders.
      const probe = m.probe || { x: Math.cos(time / 1900) * 0.55, y: Math.sin(time / 1300) * 0.55 };
      const px = ((probe.x + 1) / 2) * size;
      const py = ((probe.y + 1) / 2) * size;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      diamond(ctx, px, py, r * 2.4);
      ctx.stroke();
      if (!updateNetwork) return;
      network.predict(probe.x, probe.y);
      nodes.forEach(({ layer, i }, n) => {
        const value = layer === 0 ? [probe.x, probe.y][i] : network.layers[layer - 1].out[i];
        nodeRefs.current[n].style.fill = rgb((value > 0 ? CORE : EMBER).map((c, k) => Math.round(INK[k] + (c - INK[k]) * Math.min(Math.abs(value) * 0.95 + 0.05, 1))));
      });
    };

    const tick = (time) => {
      const m = model.current;
      owed = Math.min(owed + ((time - (last || time)) / 1000) * STEPS_PER_SECOND, 6);
      last = time;
      while (owed >= 1) {
        owed -= 1;
        if (m.points.length && m.network.steps < m.limit) score = m.network.train(m.points);
      }
      if (!m.solved && m.points.length > 20 && score >= 0.98 && m.network.steps > 20) {
        m.solved = true;
        window.dispatchEvent(new Event("spark:wave"));
      }
      draw(time);
      frame = requestAnimationFrame(tick);
    };

    resize();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    // Train only while the section is on screen.
    const viewObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    }, { threshold: 0.2 });
    viewObserver.observe(sectionRef.current);

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  const locate = (event) => {
    const box = boardRef.current.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * 2 - 1,
      y: ((event.clientY - box.top) / box.height) * 2 - 1,
    };
  };

  const addPoint = (event) => {
    const m = model.current;
    const at = locate(event);
    const spread = () => (Math.random() - 0.5) * 0.09;
    const added = Array.from({ length: 4 }, (_, i) => ({ x: at.x + (i ? spread() : 0), y: at.y + (i ? spread() : 0), label }));
    m.points = [...m.points, ...added].slice(-MAX_POINTS);
    m.limit = m.network.steps + MAX_STEPS;
    m.solved = false;
    setShape("");
  };

  const pick = (name) => {
    setShape(name);
    restart(SHAPES[name](POINTS, Math.random));
  };

  return (
    <section ref={sectionRef} className="wrap grid items-center gap-x-14 gap-y-10 py-24 sm:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="lg:order-2">
        <div data-quiet>
          <h2 className="title-lg">Train the spark</h2>
          <p className="lede mt-5">
            This is a real neural network, learning in your browser right now. Add your own points
            to the board and watch it redraw the line between cyan and ember.
          </p>
        </div>
        <svg data-quiet viewBox={`0 0 570 ${HEIGHT}`} className="mt-6 w-full" aria-hidden="true">
          {wires.map((wire, i) => (
            <path key={wire.d} ref={(element) => { wireRefs.current[i] = element; }} d={wire.d} fill="none" />
          ))}
          {nodes.map(({ layer, i, x, y }, n) => (
            <path
              key={`${layer}-${i}`}
              ref={(element) => { nodeRefs.current[n] = element; }}
              d={`M${x} ${y - 15}L${x + 15} ${y}L${x} ${y + 15}L${x - 15} ${y}Z`}
              stroke="#ffd3a1"
              strokeWidth="1.5"
            />
          ))}
          {/* The network's output is the spark itself. */}
          <path data-spark d={`M506 ${HEIGHT / 2 - 40}l40 40l-40 40l-40-40Z`} fill="none" />
        </svg>
      </div>

      <div className="lg:order-1">
        <div className="panel panel-still p-1.5" style={{ "--cut": "40px" }}>
          <canvas
            ref={boardRef}
            role="img"
            aria-label="A board of cyan and ember points, colored by what the network has learned"
            className="cut-img block aspect-square w-full cursor-crosshair"
            style={{ "--cut": "38px" }}
            onClick={addPoint}
            onPointerMove={(event) => { if (event.pointerType !== "touch") model.current.probe = locate(event); }}
            onPointerLeave={() => { model.current.probe = null; }}
          />
        </div>
        <p ref={scoreRef} className="mt-4 font-head text-lg font-semibold text-sand" />
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Shape to learn">
            {Object.keys(SHAPES).map((name) => (
              <button key={name} type="button" className="btn btn-quiet btn-small" aria-pressed={shape === name} onClick={() => pick(name)}>
                {name}
              </button>
            ))}
            <button type="button" className="btn btn-quiet btn-small" onClick={() => { setShape(""); restart([]); }}>Clear</button>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Color of the points you add">
            {[[1, "Cyan", "bg-core"], [-1, "Ember", "bg-ember"]].map(([value, name, color]) => (
              <button key={name} type="button" className="btn btn-quiet btn-small" aria-pressed={label === value} onClick={() => setLabel(value)}>
                <span aria-hidden="true" className={`h-2.5 w-2.5 rotate-45 outline outline-1 outline-ink ${color}`} /> {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
