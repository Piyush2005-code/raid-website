import React, { useEffect, useRef } from 'react';

/**
 * The RAID logo redrawn as vectors. The spark above the I is not drawn here:
 * the `data-spark` diamond marks where SparkBackground should put it.
 */
const LETTERS = [
  { fill: 'stem', d: 'M0 82H61V834H0Z' },
  { fill: 'rTop', d: 'M60 300H261L220 348H60Z' },
  { fill: 'rBowl', fillRule: 'evenodd', d: 'M60 380H187L229 424V492L172 548L295 703H200L60 563ZM60 413V530H135L189 470L133 413Z' },
  { fill: 'aLeft', d: 'M385 310L415 412L387 414L300 703H272Z' },
  { fill: 'aRight', d: 'M385 310L510 703H462L372 414Z' },
  { fill: 'core', d: 'M372 558H415L430 591H355Z' },
  { fill: 'aBar', d: 'M349 619H435L463 703H436L414 648H337Z' },
  { fill: 'ember', d: 'M330 669H353L340 703H319Z' },
  { fill: 'i', d: 'M555 288H586V703H512L555 652Z' },
  { fill: 'dOuter', d: 'M687 300H892L985 392V672L878 773H687V728H858L930 658V410L868 348H687Z' },
  { fill: 'dInner', fillRule: 'evenodd', d: 'M687 380H785L820 417V675L785 703H687ZM715 409V674H765L790 650V435L765 409Z' },
  { fill: 'ember', d: 'M195 728H342L312 772H232Z' },
  { fill: 'foot', d: 'M433 728H600L563 772H468Z' },
];

const DEPTH_LAYERS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]; // back to front

const GRADIENTS = {
  stem: [[0, '#12405f'], [0.42, '#5f9fbd'], [0.62, '#efe0cd'], [0.78, '#ffd07a'], [1, '#ff9a4d']],
  rTop: [[0, '#d2623c'], [1, '#ffc79a']],
  rBowl: [[0, '#8fb3c6'], [0.45, '#f3dcc3'], [1, '#ff6b3d']],
  aLeft: [[0, '#ffd3a1'], [0.45, '#f6cfa6'], [0.6, '#7fa3b8'], [1, '#456a80']],
  aRight: [[0, '#ffd3a1'], [0.5, '#f4c9a0'], [0.72, '#8fc4d6'], [1, '#2fe0f5']],
  aBar: [[0, '#ffc994'], [1, '#ffe6b8']],
  i: [[0, '#f3a26c'], [0.3, '#ffd9ab'], [0.62, '#f7e2c8'], [0.8, '#4fd9ec'], [1, '#22d6ee']],
  dOuter: [[0, '#cfc6d0'], [0.4, '#d9b7ad'], [0.62, '#ff7a45'], [1, '#ff6b3d']],
  dInner: [[0, '#f7e4cf'], [0.45, '#ffcb96'], [1, '#ff6b3d']],
};

export default function Wordmark({ className = '' }) {
  const svgRef = useRef(null);
  const glintRef = useRef(null);

  // The cursor throws an ember glint on the metal and turns the letters slightly.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const depth = { x: 0.4, y: 1.7, toX: 0.4, toY: 1.7 };
    let frame = 0;

    const turn = () => {
      depth.x += (depth.toX - depth.x) * 0.1;
      depth.y += (depth.toY - depth.y) * 0.1;
      svgRef.current?.style.setProperty('--depth-x', `${depth.x.toFixed(3)}px`);
      svgRef.current?.style.setProperty('--depth-y', `${depth.y.toFixed(3)}px`);
      const moving = Math.abs(depth.toX - depth.x) + Math.abs(depth.toY - depth.y) > 0.01;
      frame = moving ? requestAnimationFrame(turn) : 0;
    };

    const onMove = (event) => {
      const svg = svgRef.current;
      const matrix = svg?.getScreenCTM();
      if (!matrix || svg.getBoundingClientRect().bottom < 0) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      glintRef.current?.setAttribute('cx', point.x);
      glintRef.current?.setAttribute('cy', point.y);
      if (still) return;
      depth.toX = (0.5 - event.clientX / window.innerWidth) * 5;
      depth.toY = 1.7 + (0.5 - event.clientY / window.innerHeight) * 2.4;
      if (!frame) frame = requestAnimationFrame(turn);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <svg ref={svgRef} className={`wordmark ${className}`} viewBox="0 70 985 770" role="img" aria-label="RAID">
      <defs>
        {Object.entries(GRADIENTS).map(([name, stops]) => (
          <linearGradient key={name} id={`wm-${name}`} x1="0" y1="0" x2={name.startsWith('r') || name === 'aBar' ? 1 : 0.12} y2={name === 'rTop' || name === 'aBar' ? 0 : 1}>
            {stops.map(([at, color]) => <stop key={at} offset={at} stopColor={color} />)}
          </linearGradient>
        ))}
        <linearGradient id="wm-side" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="830">
          <stop offset="0" stopColor="#0c2c3f" /><stop offset="0.5" stopColor="#3b2f33" /><stop offset="1" stopColor="#6e2a17" />
        </linearGradient>
        <linearGradient id="wm-foot"><stop offset="0.46" stopColor="#ffdfae" /><stop offset="0.46" stopColor="#2fe0f5" /></linearGradient>
        <linearGradient id="wm-core"><stop offset="0" stopColor="#2fe0f5" /><stop offset="1" stopColor="#8ff2ff" /></linearGradient>
        <linearGradient id="wm-ember"><stop offset="0" stopColor="#ff6b3d" /><stop offset="1" stopColor="#ff8a5c" /></linearGradient>
        <radialGradient id="wm-glint" ref={glintRef} gradientUnits="userSpaceOnUse" cx="-900" cy="-900" r="210">
          <stop offset="0" stopColor="#fff6e6" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffb27d" stopOpacity="0" />
        </radialGradient>
        <mask id="wm-reveal" maskUnits="userSpaceOnUse" x="-20" y="0" width="1040" height="900">
          <path className="wordmark-reveal" d="M570 -1180L1970 220L570 1620L-830 220Z" fill="#fff" />
        </mask>
      </defs>
      <g mask="url(#wm-reveal)">
        {DEPTH_LAYERS.map((layer) => (
          <g key={layer} className="wordmark-depth" style={{ '--layer': layer }} fill="url(#wm-side)">
            {LETTERS.map(({ d, fillRule }) => <path key={d} d={d} fillRule={fillRule} />)}
          </g>
        ))}
        {LETTERS.map(({ fill, ...shape }) => <path key={shape.d} {...shape} fill={`url(#wm-${fill})`} />)}
        <g fill="url(#wm-glint)">
          {LETTERS.map(({ d, fillRule }) => <path key={d} d={d} fillRule={fillRule} />)}
        </g>
      </g>
      <path data-spark="hero" d="M570 157L636 223L570 289L504 223Z" fill="none" />
    </svg>
  );
}
