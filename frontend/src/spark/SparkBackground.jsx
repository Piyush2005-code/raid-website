import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { createCircuitTextures, TILE_CSS } from './circuitTexture';
import { lightPanels } from './lightPanels';
import { FRAGMENT, VERTEX } from './shaders';

/**
 * The site's background: the diamond from the RAID logo, lighting a circuit board.
 *
 * One fixed canvas sits behind every page. The spark docks to whichever
 * element marked `data-spark` is nearest the middle of the screen, so it travels
 * down the page as you scroll. The width of that element sets the spark's size.
 *
 * Mark text that sits straight on the background with `data-quiet`, and the
 * board dims behind it. Dispatch `spark:wave` on `window` to send out a wave.
 */

// Start sharp, and drop a step while the device cannot hold about 45 fps.
const QUALITY = [1.5, 1, 0.75];
const SAMPLE_FRAMES = 60;
const UNIFORMS = [
  'uMask', 'uData', 'uResolution', 'uDpr', 'uTime', 'uScroll', 'uTile', 'uSpark',
  'uSize', 'uPointer', 'uPointerOn', 'uTilt', 'uReveal', 'uWave', 'uQuiet',
];

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed to compile');
  }
  return shader;
}

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Shader failed to link');
  }
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const upload = (unit, image, mipmaps) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  };
  const { mask, data } = createCircuitTextures();
  const textures = [upload(0, mask, true), upload(1, data, false)];

  const u = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.uniform1i(u.uMask, 0);
  gl.uniform1i(u.uData, 1);
  gl.uniform1f(u.uTile, TILE_CSS);

  return {
    resize(width, height, dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uResolution, width, height);
      gl.uniform1f(u.uDpr, dpr);
    },
    draw(s) {
      gl.uniform1f(u.uTime, s.time);
      gl.uniform1f(u.uScroll, s.scroll);
      gl.uniform2f(u.uSpark, s.x, s.y);
      gl.uniform1f(u.uSize, s.size);
      gl.uniform2f(u.uPointer, s.pointerX, s.pointerY);
      gl.uniform1f(u.uPointerOn, s.pointerOn);
      gl.uniform2f(u.uTilt, s.tiltX, s.tiltY);
      gl.uniform1f(u.uReveal, s.reveal);
      gl.uniform4fv(u.uQuiet, s.quiet);
      gl.uniform4f(u.uWave, s.waveX, s.waveY, s.waveRadius, s.waveStrength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    },
  };
}

/** The visible `data-spark` element nearest the middle of the screen. */
function findDock(height) {
  let best = null;
  let bestDistance = Infinity;
  for (const element of document.querySelectorAll('[data-spark]')) {
    const box = element.getBoundingClientRect();
    if (!box.width) continue;
    const distance = Math.abs(box.top + box.height / 2 - height * 0.45);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = { element, x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width / 2 };
    }
  }
  return best;
}

/** Boxes of up to four on-screen `data-quiet` elements, as centre and half size. */
function readQuietBoxes(target, height) {
  target.fill(0);
  let i = 0;
  for (const element of document.querySelectorAll('[data-quiet]')) {
    const box = element.getBoundingClientRect();
    if (!box.width || box.bottom < -200 || box.top > height + 200) continue;
    target.set([box.left + box.width / 2, box.top + box.height / 2, box.width / 2, box.height / 2], i * 4);
    i += 1;
    if (i === 4) break;
  }
}

export default function SparkBackground() {
  const canvasRef = useRef(null);
  const waveRef = useRef(() => {});
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer = null;
    try {
      renderer = createRenderer(canvas);
    } catch (error) {
      console.warn('Spark background is off:', error);
    }
    if (!renderer) {
      canvas.style.display = 'none'; // the CSS gradient on <html> stays
      return undefined;
    }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let dock = null;
    let offset = { x: 0, y: 0, size: 0 };
    let pointerTarget = 0;
    let quality = 0;
    const speed = { total: 0, frames: 0, previous: Infinity, settled: false };
    const state = {
      time: 4, scroll: 0, x: 0, y: 0, size: 40, pointerX: 0, pointerY: 0, pointerOn: 0,
      tiltX: 0, tiltY: 0, reveal: still.matches ? 1e5 : 0,
      waveX: 0, waveY: 0, waveRadius: 0, waveStrength: 0,
      quiet: new Float32Array(16),
    };

    const step = (delta) => {
      const next = findDock(height);
      if (next) {
        // On a new dock, keep the current position as an offset and ease it out.
        // Between docks the offset is zero, so the spark never lags the page.
        if (dock && next.element !== dock) {
          offset = { x: state.x - next.x, y: state.y - next.y, size: state.size - next.size };
        }
        dock = next.element;
        const ease = still.matches ? 0 : Math.exp(-delta * 4.2);
        offset.x *= ease;
        offset.y *= ease;
        offset.size *= ease;
        state.x = next.x + offset.x;
        state.y = next.y + offset.y;
        state.size = Math.max(next.size + offset.size, 4);
      }
      readQuietBoxes(state.quiet, height);
      state.scroll = window.scrollY;
      if (still.matches) return;

      state.time += delta;
      state.reveal = Math.min(state.reveal + delta * (500 + state.reveal * 1.4), 1e5);
      state.waveRadius += delta * (700 + state.waveRadius * 0.6);
      state.waveStrength *= Math.exp(-delta * 1.7);
      state.pointerOn += (pointerTarget - state.pointerOn) * (1 - Math.exp(-delta * 6));
      const tiltX = (state.pointerX / width - 0.5) * 2 * state.pointerOn;
      const tiltY = (state.pointerY / height - 0.5) * 2 * state.pointerOn;
      state.tiltX += (tiltX - state.tiltX) * (1 - Math.exp(-delta * 3));
      state.tiltY += (tiltY - state.tiltY) * (1 - Math.exp(-delta * 3));
    };

    const applySize = () => renderer.resize(width, height, Math.min(window.devicePixelRatio || 1, QUALITY[quality]));

    const watchSpeed = (delta) => {
      if (!delta || speed.settled) return;
      speed.total += delta;
      speed.frames += 1;
      if (speed.frames < SAMPLE_FRAMES) return;
      const average = speed.total / speed.frames;
      speed.total = 0;
      speed.frames = 0;

      if (average > speed.previous * 0.85) {
        // Fewer pixels did not help, so the browser is capping the frame rate.
        quality -= 1;
        speed.settled = true;
      } else if (average > 0.022 && quality < QUALITY.length - 1) {
        speed.previous = average;
        quality += 1;
      } else {
        speed.settled = true;
        return;
      }
      applySize();
    };

    const tick = (now) => {
      frame = 0;
      const delta = Math.min((now - (last || now)) / 1000, 0.05);
      if (!still.matches) watchSpeed(delta);
      last = now;
      step(delta);
      lightPanels(state, height);
      renderer.draw(state);
      if (!still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      applySize();
      request();
    };
    const wave = (x, y, strength) => {
      Object.assign(state, { waveX: x, waveY: y, waveRadius: 0, waveStrength: strength });
      request();
    };
    waveRef.current = () => {
      if (!still.matches) wave(state.x, state.y, 0.9);
      // Content of the new page has not been laid out yet on this frame.
      requestAnimationFrame(request);
    };

    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      state.pointerX = event.clientX;
      state.pointerY = event.clientY;
      pointerTarget = 1;
    };
    const onLeave = () => { pointerTarget = 0; };
    const onDown = (event) => { if (!still.matches) wave(event.clientX, event.clientY, 0.6); };
    const onSparkWave = () => { if (!still.matches) wave(state.x, state.y, 1.1); };
    const onVisible = () => { last = 0; request(); };
    const onContextLost = (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      canvas.style.display = 'none';
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('spark:wave', onSparkWave);
    still.addEventListener('change', request);
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', request);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('spark:wave', onSparkWave);
      still.removeEventListener('change', request);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      waveRef.current = () => {};
      renderer.destroy();
    };
  }, []);

  // Every page change sends a wave of light across the board.
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    waveRef.current();
  }, [pathname]);

  return <canvas ref={canvasRef} className="spark-canvas" aria-hidden="true" />;
}
