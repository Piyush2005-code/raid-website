import { useEffect } from 'react';

const MAX_TILT = 5; // degrees

/** Panels marked `panel-live` lean towards a mouse that is over them. */
export function usePanelTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    let current = null;

    const release = () => {
      current?.style.removeProperty('--tilt-x');
      current?.style.removeProperty('--tilt-y');
      current = null;
    };
    const onMove = (event) => {
      const panel = event.target instanceof Element ? event.target.closest('.panel-live') : null;
      if (panel !== current) release();
      if (!panel) return;
      current = panel;
      const box = panel.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      panel.style.setProperty('--tilt-x', `${(-y * MAX_TILT).toFixed(2)}deg`);
      panel.style.setProperty('--tilt-y', `${(x * MAX_TILT).toFixed(2)}deg`);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    return () => {
      release();
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', release);
    };
  }, []);
}
