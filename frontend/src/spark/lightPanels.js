const written = new WeakMap();

/**
 * Tells each panel on screen where the spark and the cursor are, in the panel's
 * own coordinates. The CSS for `.panel` uses these to light its edges.
 */
export function lightPanels({ x, y, pointerX, pointerY, pointerOn }, viewportHeight) {
  const updates = [];
  for (const panel of document.querySelectorAll('.panel')) {
    const box = panel.getBoundingClientRect();
    if (box.bottom < 0 || box.top > viewportHeight) continue;
    const lit = pointerOn > 0.05;
    const values = [
      Math.round((x - box.left) / 3) * 3,
      Math.round((y - box.top) / 3) * 3,
      lit ? Math.round((pointerX - box.left) / 3) * 3 : -999,
      lit ? Math.round((pointerY - box.top) / 3) * 3 : -999,
    ];
    const key = values.join();
    if (written.get(panel) !== key) updates.push([panel, key, values]);
  }
  // Writes come after every read, so the browser lays the page out only once.
  for (const [panel, key, [sx, sy, px, py]] of updates) {
    written.set(panel, key);
    panel.style.setProperty('--spark-at', `${sx}px ${sy}px`);
    panel.style.setProperty('--pointer-at', `${px}px ${py}px`);
  }
}
