export const vertexShader = `#version 300 es
void main() {
  // Um triângulo só, cobrindo a tela inteira
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/**
 * Metal líquido por raymarching. Cada forma é uma função de distância que
 * devolve (distância, brilho azul); na troca, a forma atual é sugada por uma
 * massa derretida e a próxima nasce dela. Como só uma aparece por vez, há um
 * programa por forma: compila bem mais rápido do que um com todas.
 */
export const fragmentShader = (id: number) => `#version 300 es
#define SHAPE ${id}
precision highp float;

uniform vec2 uCenter;    // centro da escultura, em pixels
uniform float uUnit;     // unidades de mundo por pixel
uniform float uTime;
uniform float uMelt;     // quanto está derretido
uniform mat3 uRot;
uniform vec4 uDrop;      // gota do cursor: posição e raio
uniform vec4 uWave;      // onda do clique: origem e idade

out vec4 outColor;

const float CAM = 9.0;
const float BOUND = 2.75;
const vec3 AZURE = vec3(0.03, 0.14, 0.95);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// União que também mistura o brilho
vec2 join(vec2 a, vec2 b, float k) {
  float h = clamp(0.5 + 0.5 * (a.x - b.x) / k, 0.0, 1.0);
  return vec2(smin(a.x, b.x, k), mix(a.y, b.y, h));
}

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}

float disc(vec3 p, float r, float h, float e) {
  vec2 q = vec2(length(p.xz) - r, abs(p.y) - h) + e;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - e;
}

float torus(vec3 p, float r, float w) {
  return length(vec2(length(p.xz) - r, p.y)) - w;
}

float ripple(vec3 p) {
  return sin(p.x * 2.6 + uTime * 0.9) * sin(p.y * 2.3 - uTime * 0.7)
       * sin(p.z * 2.8 + uTime * 0.8);
}

// 0: o símbolo de código, pingando
#if SHAPE == 0
vec2 shape(vec3 p) {
  p.y += 0.07 * sin(p.x * 1.6 + uTime);
  p.z += 0.16 * sin(p.x * 1.2 - uTime * 0.8);
  vec3 q = vec3(abs(p.x), p.yz);
  float w = 0.23 + 0.035 * sin(p.y * 4.0 + uTime * 1.6);
  float d = capsule(q, vec3(1.95, 0.0, 0.0), vec3(1.08, 0.86, 0.0), w);
  d = smin(d, capsule(q, vec3(1.95, 0.0, 0.0), vec3(1.08, -0.86, 0.0), w), 0.22);
  d = min(d, capsule(p, vec3(-0.36, -1.2, 0.0), vec3(0.36, 1.2, 0.0), w));
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float t = fract(uTime * 0.2 + f * 0.37);
    vec3 o = vec3(f == 0.0 ? -0.36 : (f - 1.5) * 2.16, (f == 0.0 ? -1.2 : -0.86), 0.0);
    o.y -= t * t * 1.5;
    d = smin(d, length(p - o) - 0.15 * (1.0 - t), 0.28);
  }
  return vec2(d, 0.0);
}
#endif

// 1: uma janela de navegador que escorre
#if SHAPE == 1
vec2 shape(vec3 p) {
  p.y -= 0.35;
  p.z += 0.16 * sin(p.x * 1.4 + uTime * 0.8) + 0.12 * p.y * p.y * step(p.y, 0.0);
  float d = box(p, vec3(1.75, 1.15, 0.1), 0.1);
  d = max(d, -box(p - vec3(0.0, -0.18, 0.14), vec3(1.6, 0.8, 0.09), 0.06));
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float x = -1.45 + f * 0.72;
    float len = 0.35 + 0.4 * fract(f * 0.618) + 0.22 * sin(uTime * 0.7 + f * 2.1);
    d = smin(d, capsule(p, vec3(x, -1.05, 0.0), vec3(x, -1.1 - len, 0.0), 0.075), 0.3);
    d = smin(d, length(p - vec3(x, -1.12 - len, 0.0)) - 0.125, 0.12);
  }
  d = min(d, box(p - vec3(-0.8, -0.18, 0.12), vec3(0.6, 0.6, 0.1), 0.07));
  d = min(d, box(p - vec3(0.72, 0.28, 0.12), vec3(0.7, 0.09, 0.08), 0.07));
  d = min(d, box(p - vec3(0.55, -0.02, 0.12), vec3(0.53, 0.09, 0.08), 0.07));
  float glow = box(p - vec3(0.5, -0.56, 0.15), vec3(0.48, 0.17, 0.12), 0.11);
  glow = min(glow, length(p - vec3(-1.5, 0.89, 0.12)) - 0.085);
  d = min(d, length(vec3(abs(p.x + 1.095) - 0.135, p.y - 0.89, p.z - 0.12)) - 0.085);
  return join(vec2(d, 0.0), vec2(glow, 1.0), 0.03);
}
#endif

// 2: torre de servidores torcida
#if SHAPE == 2
vec2 shape(vec3 p) {
  p.xz *= rot(p.y * 0.5 * sin(uTime * 0.6));
  float id = clamp(round(p.y / 0.98), -1.0, 1.0);
  vec3 q = vec3(p.x, p.y - id * 0.98, p.z);
  float d = box(q, vec3(1.35, 0.34, 0.95), 0.1);
  float slot = clamp(round((q.x - 0.45) / 0.2), -3.0, 3.0);
  d = max(d, -box(q - vec3(0.45 + slot * 0.2, 0.0, 0.95), vec3(0.045, 0.19, 0.1), 0.04));
  vec3 c = vec3(abs(p.x) - 1.0, max(abs(p.y) - 1.0, 0.0), abs(p.z) - 0.62);
  d = smin(d, length(c) - 0.1, 0.26);
  float led = clamp(round((q.x + 0.85) / 0.24), -1.0, 1.0);
  float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + led * 2.0 + id * 1.7);
  float glow = length(q - vec3(-0.85 + led * 0.24, 0.0, 0.96)) - 0.06 - 0.035 * pulse;
  return join(vec2(d, 0.0), vec2(glow, 1.0), 0.03);
}
#endif

// 3: banco de dados que respira, com registros em órbita
#if SHAPE == 3
vec2 shape(vec3 p) {
  float gap = 0.8 + 0.13 * sin(uTime * 1.1);
  float d = disc(p, 1.22, 0.27, 0.12);
  d = smin(d, disc(p - vec3(0.0, gap, 0.0), 1.22, 0.27, 0.12), 0.24);
  d = smin(d, disc(p + vec3(0.0, gap, 0.0), 1.22, 0.27, 0.12), 0.24);
  d = smin(d, length(p.xz) - 0.3 + 10.0 * max(abs(p.y) - 1.0, 0.0), 0.3);
  vec3 q = p;
  q.xy *= rot(0.32);
  q.xz *= rot(uTime * 0.5);
  float a = 6.28318 / 9.0;
  float k = round(atan(q.z, q.x) / a);
  q.xz *= rot(-k * a);
  float glow = length(q - vec3(1.85, 0.16 * sin(k * 2.4 + uTime * 2.0), 0.0)) - 0.12;
  return join(vec2(d, 0.0), vec2(glow, 1.0), 0.12);
}
#endif

// 4: foguete com rastro de gotas
#if SHAPE == 4
vec2 shape(vec3 p) {
  p.xy *= rot(0.5);
  p.y -= 0.35 + 0.06 * sin(uTime * 1.7);
  float r = length(p.xz);
  // Fuso: dois arcos que se encontram no bico
  float d = (length(vec2(r + 1.25, p.y)) - 1.93) * 0.95;
  d = -smin(-d, p.y + 1.02, 0.12);
  d = smin(d, disc(p + vec3(0.0, 1.1, 0.0), 0.34, 0.13, 0.05), 0.08);
  vec3 q = p;
  float a = 6.28318 / 3.0;
  q.xz *= rot(-round(atan(q.z, q.x) / a) * a);
  q.y += 0.95 + (q.x - 0.5) * 0.8;
  d = smin(d, box(q - vec3(0.68, 0.0, 0.0), vec3(0.4, 0.3, 0.05), 0.05), 0.12);
  vec3 w = p - vec3(0.0, 0.35, 0.62);
  d = smin(d, torus(w.xzy, 0.2, 0.06), 0.05);
  float glow = length(w) - 0.16;
  for (int i = 0; i < 5; i++) {
    float t = fract(uTime * 0.55 + float(i) * 0.2);
    vec3 o = vec3(0.13 * sin(float(i) * 2.4 + uTime * 3.0) * t, -1.2 - t * 1.4, 0.0);
    glow = smin(glow, length(p - o) - 0.27 * (1.0 - t), 0.2);
  }
  return join(vec2(d, 0.0), vec2(glow, 1.0), 0.05);
}
#endif

// 5: tudo encaixado, anéis girando em volta de um núcleo
#if SHAPE == 5
vec2 shape(vec3 p) {
  vec3 q = p;
  q.yz *= rot(uTime * 0.45);
  float d = torus(q, 1.95, 0.15);
  q.xy *= rot(1.2 + uTime * 0.6);
  d = min(d, torus(q, 1.5, 0.14));
  q.yz *= rot(1.2 - uTime * 0.8);
  d = min(d, torus(q, 1.07, 0.13));
  float glow = length(p) - 0.52 - 0.05 * ripple(p * 2.5);
  return join(vec2(d, 0.0), vec2(glow, 1.0), 0.05);
}
#endif

vec2 map(vec3 p) {
  vec3 q = p;
  q.xz *= rot(uMelt * p.y * 0.9);

  // Uma forma por vez: a troca acontece escondida dentro da massa derretida
  float s = mix(1.0, 0.3, uMelt);
  vec2 res = shape(q / s);
  res.x *= s;

  if (uMelt > 0.001) {
    vec3 w = p + 0.24 * sin(p.yzx * 2.3 + uTime * vec3(1.9, 1.5, 2.2));
    float blob = length(w) - 1.4 * uMelt + 0.12 * ripple(p * 1.7);
    for (int i = 0; i < 3; i++) {
      float f = float(i) * 2.09 + uTime * 1.3;
      vec3 o = vec3(cos(f), sin(f * 1.3), sin(f)) * 1.9 * uMelt;
      blob = smin(blob, length(p - o) - 0.3 * uMelt, 0.5);
    }
    res = join(res, vec2(blob + 0.5 * (1.0 - smoothstep(0.0, 0.25, uMelt)), 0.0),
               0.05 + 0.4 * uMelt);
  }
  if (uDrop.w > 0.001) {
    res = join(res, vec2(length(p - uDrop.xyz) - uDrop.w, 0.0), 0.5);
  }
  if (uWave.w < 2.5) {
    float l = length(p - uWave.xyz);
    float front = smoothstep(0.0, 0.5, uWave.w * 3.2 - l);
    res.x += 0.07 * exp(-uWave.w * 1.9) * front * sin(l * 9.0 - uWave.w * 15.0);
  }
  return res;
}

// Normal em xyz, brilho em w
vec4 surface(vec3 p) {
  // Em laço, para o compilador não repetir map() quatro vezes
  vec3 n = vec3(0.0);
  float glow = 0.0;
  for (int i = min(int(uTime), 0); i < 4; i++) {
    vec3 e = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
    vec2 m = map(p + e * 0.004);
    n += e * m.x;
    glow += m.y * 0.25;
  }
  return vec4(normalize(n), clamp(glow, 0.0, 1.0));
}

float band(float x, float c, float w, float soft) {
  return smoothstep(w + soft, w, abs(x - c));
}

// Estúdio: caixas de luz brancas, um lado azul e um fio quente
vec3 studio(vec3 r) {
  float a = atan(r.x, r.z);
  vec3 c = mix(vec3(0.008, 0.01, 0.018), vec3(0.07, 0.09, 0.14), smoothstep(-0.6, 0.8, r.y));
  c += vec3(1.0, 1.02, 1.08) * (0.35 + 1.5 * smoothstep(0.7, 0.95, r.y)) * smoothstep(0.5, 0.7, r.y) * band(r.x, 0.1, 0.4, 0.2);
  c += vec3(0.85, 0.92, 1.0) * 1.7 * band(a, -0.95, 0.16, 0.07) * band(r.y, 0.05, 0.55, 0.15);
  c += vec3(0.9, 0.95, 1.0) * 0.8 * band(a, 0.62, 0.05, 0.04) * band(r.y, 0.1, 0.6, 0.1);
  c += vec3(0.03, 0.12, 0.9) * 1.5 * band(a, 1.6, 0.4, 0.35) * band(r.y, -0.1, 0.5, 0.4);
  c += vec3(0.03, 0.11, 0.8) * 0.8 * smoothstep(-0.35, -0.95, r.y);
  c += vec3(1.0, 0.33, 0.1) * 1.8 * band(a, -1.95, 0.12, 0.2) * band(r.y, -0.15, 0.45, 0.25);
  c += vec3(0.4, 0.5, 0.7) * 0.5 * band(r.y, -0.02, 0.015, 0.03);
  return c;
}

vec3 emission(vec3 n, vec3 v) {
  float f = max(dot(n, v), 0.0);
  return AZURE * (0.6 + 0.8 * f) + vec3(0.3, 0.42, 0.7) * pow(f, 5.0);
}

vec3 metal(vec3 p, vec3 rd) {
  vec4 s = surface(p);
  vec3 n = s.xyz;
  vec3 v = -rd;
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  vec3 r = reflect(rd, n);
  vec3 c = studio(uRot * r);

  // Um rebote: o metal reflete a si mesmo
  float t = 0.1, near = 1.0;
  bool hit = false;
  for (int i = 0; i < 18; i++) {
    float h = map(p + r * t).x;
    near = min(near, 7.0 * h / t);
    if (h < 0.012) { hit = true; break; }
    t += max(h, 0.03);
    if (t > 3.0) break;
  }
  if (hit) {
    vec4 m = surface(p + r * t);
    vec3 own = mix(studio(uRot * reflect(r, m.xyz)) * 0.6, emission(m.xyz, -r), m.w);
    // Rebote muito curto vira serrilhado: entra aos poucos com a distância
    c = mix(c * 0.55, own, smoothstep(0.1, 0.4, t));
    near = 1.0;
  }
  c *= mix(0.45, 1.0, clamp(near, 0.0, 1.0));

  // Película de óleo: a cor muda com o ângulo
  vec3 film = 0.5 + 0.5 * cos(6.28318 * (ndv * 1.15 + 0.12 * ripple(p) + vec3(0.02, 0.2, 0.42)));
  c *= mix(vec3(0.95), 0.45 + film * 1.1, 0.75 * pow(1.0 - ndv, 1.2));
  c += film * vec3(0.3, 0.5, 1.0) * 0.35 * pow(1.0 - ndv, 4.0);
  return mix(c, emission(n, v), s.w);
}

void main() {
  vec2 px = (gl_FragCoord.xy - uCenter) * uUnit;
  vec3 ro = vec3(0.0, 0.0, CAM) * uRot;
  vec3 rd = normalize(vec3(px, -CAM)) * uRot;

  // Fora da esfera envolvente não há nada a desenhar
  float b = dot(ro, rd);
  float disc2 = b * b - CAM * CAM + BOUND * BOUND;
  outColor = vec4(0.0);
  if (disc2 <= 0.0) return;
  float h = sqrt(disc2);
  float t = -b - h, end = -b + h;

  float pixel = uUnit / CAM;
  float best = 1e3, bestT = t, halo = 0.0;
  for (int i = 0; i < 80; i++) {
    vec2 m = map(ro + rd * t);
    float cover = m.x / (t * pixel);
    if (cover < best) { best = cover; bestT = t; }
    halo += m.y * exp(-max(m.x, 0.0) * 6.0) * 0.012;
    if (cover < 0.25) break;
    t += m.x * 0.78;
    if (t > end) break;
  }

  // Borda suave: raios que passam a menos de um pixel contam em parte
  float alpha = clamp(1.25 - best, 0.0, 1.0);
  vec3 c = alpha > 0.0 ? metal(ro + rd * bestT, rd) : vec3(0.0);
  c = c * alpha + AZURE * halo * smoothstep(0.0, 1.2, h);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0
       * step(0.004, max(c.r, max(c.g, c.b)));
  // Alfa pré-multiplicado: o halo soma luz sem cobrir o nome atrás
  outColor = vec4(max(c, 0.0), max(alpha, max(c.b, max(c.r, c.g)) * 0.35));
}`;
