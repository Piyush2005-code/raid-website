export const VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;

export const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uMask;
uniform sampler2D uData;
uniform vec2 uResolution;   // CSS pixels
uniform float uDpr;
uniform float uTime;
uniform float uScroll;
uniform float uTile;
uniform vec2 uSpark;        // CSS pixels from the top left
uniform float uSize;        // half the diamond's width
uniform vec2 uPointer;
uniform float uPointerOn;
uniform vec2 uTilt;         // -1 to 1
uniform float uReveal;      // radius lit so far on first load
uniform vec4 uQuiet[4];     // text boxes: centre, then half size
uniform vec4 uWave;         // xy origin, z radius, w strength

out vec4 outColor;

// Sampled from the RAID logo.
const vec3 INK   = vec3(0.009, 0.013, 0.022);
const vec3 STEEL = vec3(0.17, 0.40, 0.52);
const vec3 CORE  = vec3(0.16, 0.86, 0.96);
const vec3 SAND  = vec3(1.00, 0.82, 0.60);
const vec3 EMBER = vec3(1.00, 0.40, 0.21);

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// Distance measured in diamonds, so light spreads in the spark's own shape.
float diamond(vec2 p) { return (abs(p.x) + abs(p.y)) * 0.76; }

vec3 board(vec2 p, float zoom, float drift, vec2 shift, float blur, float sparkLight, float pointerLight, float wave) {
  vec2 uv = (p * zoom + uTilt * drift * 26.0 + vec2(0.0, uScroll * drift) + shift) / uTile;
  float copper = texture(uMask, uv, blur).r;
  float halo = textureLod(uMask, uv, 3.6).r;
  vec2 info = texture(uData, uv).rg;

  float id = info.g;
  float speed = 0.05 + 0.09 * hash(floor(id * 255.0));
  float head = fract(id * 17.3 + uTime * speed) * 1.8 - 0.2;
  float behind = head - info.r;
  float pulse = behind > 0.0 ? exp(-behind * 16.0) : exp(behind * 90.0);
  vec3 pulseColor = hash(floor(id * 255.0) + 3.0) > 0.62 ? mix(EMBER, SAND, pulse * 0.45) : mix(CORE, vec3(1.0), pulse * 0.3);

  vec3 color = STEEL * copper * 0.12;
  color += mix(STEEL, CORE, sparkLight) * (copper * 1.1 + halo * 0.75) * sparkLight;
  color += mix(EMBER, SAND, pointerLight * 0.5) * (copper * 0.8 + halo * 0.45) * pointerLight;
  color += pulseColor * pulse * (copper * 1.0 + halo * 0.5) * (0.42 + sparkLight * 1.2 + pointerLight * 0.5);
  color += mix(CORE, SAND, 0.35) * (copper * 1.1 + halo * 0.7) * wave;
  return color;
}

vec4 spark(vec2 q) {
  vec2 a = abs(q);
  float l1 = a.x + a.y;
  float r = length(q);
  float px = 1.5 / uSize;
  float breathe = 0.9 + 0.1 * sin(uTime * 1.7);
  vec3 color = vec3(0.0);

  // Rays: long upright, long level, short diagonals.
  color += CORE * exp(-a.x * 42.0) * exp(-a.y * 0.95) * 0.95 * breathe;
  color += CORE * exp(-a.y * 46.0) * exp(-a.x * 0.85) * 0.75 * breathe;
  vec2 g = abs(vec2(q.x + q.y, q.x - q.y)) * 0.7071;
  color += CORE * (exp(-g.x * 60.0) * exp(-g.y * 1.5) + exp(-g.y * 60.0) * exp(-g.x * 1.5)) * 0.4;
  color += CORE * 0.055 / (r * r + 0.10) * breathe * exp(-r * 0.42);

  // Four pointed star behind the frame.
  float star = pow(a.x + 0.001, 0.62) + pow(a.y + 0.001, 0.62);
  float starEdge = abs(star - 1.34) / max(fwidth(star), 0.0001);
  color += mix(EMBER, SAND, 0.4) * smoothstep(1.8, 0.4, starEdge) * 0.8;

  // The frame hides the board, so the crystal reads as solid.
  float body = 1.0 - smoothstep(1.0 - px, 1.0 + px, l1);
  vec3 inside = vec3(0.012, 0.05, 0.075) + CORE * 0.16 * (1.0 - l1);
  inside += SAND * smoothstep(0.075 + px, 0.075, abs(l1 - 0.93)) * mix(0.75, 1.05, step(0.0, -q.y));
  inside += STEEL * smoothstep(0.02 + px, 0.02, abs(l1 - 0.74)) * 0.9;
  float core = 1.0 - smoothstep(0.52 - px, 0.52 + px, l1);
  float facet = 0.72 + 0.16 * step(q.x, 0.0) + 0.14 * step(q.y, 0.0);
  float table = 1.0 - smoothstep(0.27 - px, 0.27 + px, l1);
  inside = mix(inside, CORE * facet * breathe, core);
  inside = mix(inside, vec3(0.62, 0.98, 1.0) * breathe, table * 0.8);
  color = mix(color, inside, body);

  // Chips of light falling off it.
  if (r < 7.0) {
    for (int i = 0; i < 22; i++) {
      float n = float(i) + 1.0;
      float life = fract(hash(n) + uTime * (0.05 + 0.07 * hash(n + 9.0)));
      vec2 at = vec2((hash(n + 21.0) - 0.5) * (1.2 + life * 3.4), -0.4 + life * 5.2 * hash(n + 33.0) + life * life * 1.4);
      vec2 d = abs(q - at);
      float half_ = 0.022 + 0.035 * hash(n + 47.0);
      float chip = 1.0 - smoothstep(half_ - px, half_ + px, d.x + d.y * 0.8);
      vec3 tint = hash(n + 61.0) > 0.35 ? mix(EMBER, SAND, hash(n + 5.0)) : CORE;
      color += tint * chip * sin(life * 3.1416) * (1.0 - body);
    }
  }
  return vec4(color, body);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uResolution.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 toSpark = p - uSpark;
  float dSpark = diamond(toSpark);
  float reach = 130.0 + uSize * 2.9;
  float sparkLight = 1.0 / (1.0 + pow(dSpark / reach, 2.9));
  float dPointer = diamond(p - uPointer);
  float pointerLight = uPointerOn * 0.75 / (1.0 + pow(dPointer / 95.0, 2.6));

  float dWave = diamond(p - uWave.xy);
  float wave = uWave.w * (dWave < uWave.z ? exp(-(uWave.z - dWave) / 150.0) : exp(-(dWave - uWave.z) / 14.0));
  float lit = 1.0 - smoothstep(uReveal - 120.0, uReveal, dSpark);

  // Dim the board behind text, so it stays easy to read.
  float quiet = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 outside = max(abs(p - uQuiet[i].xy) - uQuiet[i].zw, 0.0);
    quiet = max(quiet, step(1.0, uQuiet[i].z) * exp(-dot(outside, outside) / 5200.0));
  }

  vec3 color = INK;
  color += vec3(0.010, 0.055, 0.075) * exp(-dSpark / 520.0);
  vec2 corner = (p - vec2(0.0, uResolution.y)) / uResolution;
  color += vec3(0.050, 0.016, 0.006) * exp(-length(corner) * 2.6);

  vec3 copper = board(p, 1.9, 0.10, vec2(410.0, 730.0), 1.2, sparkLight * 0.30, pointerLight * 0.25, wave * 0.25) * 0.55;
  copper += board(p, 1.0, 0.32, vec2(0.0), 0.0, sparkLight, pointerLight, wave);
  color += copper * lit * (1.0 - 0.8 * quiet);

  vec4 s = spark(toSpark / uSize);
  color = mix(color, vec3(0.0), s.a) + s.rgb;

  // Soft rolloff and dither, so glows never clip or band.
  color = 1.0 - exp(-color * 1.75);
  color += (hash2(gl_FragCoord.xy) - 0.5) / 200.0;
  outColor = vec4(color, 1.0);
}`;
