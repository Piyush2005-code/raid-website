/**
 * A small neural network, trained from scratch in the browser.
 * Two inputs (x and y), two hidden layers of tanh units, one output from
 * -1 (ember) to 1 (cyan). Full-batch gradient descent with Adam.
 */
export const LAYERS = [2, 8, 8, 1];

export function createNetwork(random = Math.random) {
  const layers = [];
  for (let l = 1; l < LAYERS.length; l++) {
    const inputs = LAYERS[l - 1];
    const outputs = LAYERS[l];
    const size = outputs * (inputs + 1); // each unit's weights, then its bias
    const weights = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      const isBias = i % (inputs + 1) === inputs;
      weights[i] = (random() * 2 - 1) * (isBias ? 0.6 : Math.sqrt(6 / (inputs + outputs)) * (l === 1 ? 1.6 : 1));
    }
    layers.push({
      inputs, outputs, weights,
      gradient: new Float32Array(size), m: new Float32Array(size), v: new Float32Array(size),
      out: new Float32Array(outputs), delta: new Float32Array(outputs),
    });
  }
  const input = new Float32Array(2);
  let steps = 0;

  const predict = (x, y) => {
    input[0] = x;
    input[1] = y;
    let previous = input;
    for (const { inputs, outputs, weights, out } of layers) {
      for (let o = 0; o < outputs; o++) {
        const row = o * (inputs + 1);
        let sum = weights[row + inputs];
        for (let i = 0; i < inputs; i++) sum += weights[row + i] * previous[i];
        out[o] = Math.tanh(sum);
      }
      previous = out;
    }
    return previous[0];
  };

  /** One pass over every point. Returns the share it got right before the update. */
  const train = (points, rate = 0.012) => {
    if (!points.length) return 0;
    layers.forEach((layer) => layer.gradient.fill(0));
    let correct = 0;

    for (const { x, y, label } of points) {
      const guess = predict(x, y);
      if (guess * label > 0) correct += 1;
      // Cross-entropy on a tanh output: the slope is simply the error.
      layers[layers.length - 1].delta[0] = guess - label;

      for (let l = layers.length - 1; l >= 0; l--) {
        const { inputs, outputs, weights, gradient, delta } = layers[l];
        const previous = l ? layers[l - 1].out : input;
        for (let o = 0; o < outputs; o++) {
          const row = o * (inputs + 1);
          for (let i = 0; i < inputs; i++) gradient[row + i] += delta[o] * previous[i];
          gradient[row + inputs] += delta[o];
        }
        if (l) {
          const below = layers[l - 1];
          for (let i = 0; i < inputs; i++) {
            let sum = 0;
            for (let o = 0; o < outputs; o++) sum += delta[o] * weights[o * (inputs + 1) + i];
            below.delta[i] = sum * (1 - previous[i] * previous[i]);
          }
        }
      }
    }

    steps += 1;
    const correctM = 1 - 0.9 ** steps;
    const correctV = 1 - 0.999 ** steps;
    for (const { weights, gradient, m, v } of layers) {
      for (let i = 0; i < weights.length; i++) {
        const g = gradient[i] / points.length + weights[i] * 0.0004;
        m[i] = 0.9 * m[i] + 0.1 * g;
        v[i] = 0.999 * v[i] + 0.001 * g * g;
        weights[i] -= (rate * (m[i] / correctM)) / (Math.sqrt(v[i] / correctV) + 1e-8);
      }
    }
    return correct / points.length;
  };

  return { layers, predict, train, get steps() { return steps; } };
}

/** Practice shapes. Points lie between -1 and 1; label 1 is cyan, -1 is ember. */
export const SHAPES = {
  Moons: (n, random) => Array.from({ length: n }, (_, i) => {
    const label = i % 2 ? 1 : -1;
    const angle = random() * Math.PI;
    const noise = () => (random() - 0.5) * 0.16;
    return label > 0
      ? { x: Math.cos(angle) * 0.56 - 0.24 + noise(), y: -Math.sin(angle) * 0.62 + 0.2 + noise(), label }
      : { x: -Math.cos(angle) * 0.56 + 0.24 + noise(), y: Math.sin(angle) * 0.62 - 0.2 + noise(), label };
  }),
  Rings: (n, random) => Array.from({ length: n }, (_, i) => {
    const label = i % 3 ? -1 : 1;
    const angle = random() * Math.PI * 2;
    const radius = label > 0 ? Math.sqrt(random()) * 0.32 : 0.62 + random() * 0.2;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, label };
  }),
  Spiral: (n, random) => Array.from({ length: n }, (_, i) => {
    const label = i % 2 ? 1 : -1;
    const t = Math.sqrt(random());
    const angle = t * 4.6 + (label > 0 ? 0 : Math.PI);
    return { x: Math.cos(angle) * t * 0.88 + (random() - 0.5) * 0.05, y: Math.sin(angle) * t * 0.88 + (random() - 0.5) * 0.05, label };
  }),
};
