import { fragmentShader, vertexShader } from "./shader";

/**
 * A escultura de metal líquido da abertura.
 *
 * `getProgress` devolve o scroll medido em painéis: 0 = abertura,
 * 1..4 = interface, servidor, dados e deploy, 5 = tudo encaixado.
 */
type Options = {
  getProgress: () => number;
  reduced: boolean;
};

type Vec3 = [number, number, number];

/** Giro e inclinação de repouso de cada forma. */
const poses = [
  [-0.32, 0.1],
  [-0.5, 0.12],
  [-0.55, 0.42],
  [0.2, 0.45],
  [0.25, 0.05],
  [0.4, 0.3],
];
const last = poses.length - 1;
const TAU = Math.PI * 2;
const REACH = 2.2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
const damp = (a: number, b: number, k: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-k * dt));
const smoothstep = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);

  return t * t * (3 - 2 * t);
};

function compile(gl: WebGL2RenderingContext, shape: number) {
  const program = gl.createProgram()!;

  [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader(shape)],
  ].forEach(([type, source]) => {
    const shader = gl.createShader(type as number)!;

    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  });
  gl.linkProgram(program);

  return program;
}

export function createLiquidScene(
  container: HTMLElement,
  { getProgress, reduced }: Options,
) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });

  if (!gl) throw new Error("WebGL2 indisponível");

  Object.assign(canvas.style, {
    display: "block",
    width: "100%",
    height: "100%",
  });
  container.appendChild(canvas);

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const vao = gl.createVertexArray();
  // Um programa por forma, na ordem em que aparecem; null enquanto compila
  const programs: (WebGLProgram | null)[] = poses.map(() => null);
  const uniforms = new Map<
    WebGLProgram,
    Map<string, WebGLUniformLocation | null>
  >();

  function at(program: WebGLProgram, name: string) {
    let cache = uniforms.get(program);

    if (!cache) uniforms.set(program, (cache = new Map()));
    if (!cache.has(name))
      cache.set(name, gl!.getUniformLocation(program, name));

    return cache.get(name)!;
  }

  let pending: WebGLProgram | null = null;
  let compileTimer = 0;
  let shown = 0;
  let waiting = 0;
  let disposed = false;
  let active = false;
  let frame = 0;
  let previous = 0;
  let time = reduced ? 2 : 0;
  let scroll = getProgress();
  let width = 1;
  let height = 1;

  // Resolução adaptativa: cai se a placa de vídeo não der conta
  let quality = Math.min(Math.max(window.devicePixelRatio, 1.25), 1.5);
  let slow = 0;
  let samples = 0;

  const pointer = { x: 0, y: 0, seen: false };
  const drop = { x: 0, y: 0, r: 0 };
  const tilt = { x: 0, y: 0 };
  const wave: { origin: Vec3; age: number } = { origin: [0, 0, 0], age: 9 };

  /** À direita do texto no desktop; acima dele no celular. */
  function layout() {
    const wide = width >= 1024;
    const opening = smoothstep(scroll, 0, 1);

    return {
      x: width * (wide ? 0.71 : 0.5),
      y: height * (wide ? 0.52 : lerp(0.45, 0.32, opening)),
      unit: wide
        ? Math.max(5.7 / height, 8.4 / width)
        : Math.max(5 / width, 9.5 / height),
    };
  }

  function rotation(from: number, morph: number) {
    const a = poses[from];
    const b = poses[Math.min(from + 1, last)];
    const sway = reduced ? 0 : Math.sin(time * 0.4) * 0.14;
    // Uma volta inteira a cada troca de forma
    const yaw = lerp(a[0], b[0] + TAU, morph) + tilt.x * 0.45 + sway;
    const pitch = lerp(a[1], b[1], morph) + tilt.y * 0.25;
    const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
    const [cx, sx] = [Math.cos(pitch), Math.sin(pitch)];

    // Rx(pitch) * Ry(yaw), em colunas
    return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
  }

  const toLocal = (m: number[], [x, y, z]: Vec3): Vec3 => [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];

  /** Cursor no plano da escultura, preso ao alcance dela. */
  function pointerInWorld() {
    const { x, y, unit } = layout();
    const wx = (pointer.x - x) * unit;
    const wy = (y - pointer.y) * unit;
    const length = Math.hypot(wx, wy);
    const k = length > REACH ? REACH / length : 1;

    return { x: wx * k, y: wy * k, length };
  }

  function draw(dt: number) {
    if (!programs[shown] || !gl || disposed) return;
    const target = getProgress();

    time += dt;
    wave.age += dt;
    scroll = reduced ? Math.round(target) : damp(scroll, target, 6, dt);

    const from = clamp(Math.floor(scroll), 0, last - 1);
    const morph = smoothstep(scroll - from, 0.2, 0.8);
    // Nasce derretido e se organiza na forma do símbolo
    const birth = reduced ? 0 : 1 - smoothstep(time, 0.5, 2.1);
    const wanted = morph < 0.5 ? from : from + 1;
    const loaded = !!programs[wanted];

    if (loaded) shown = wanted;
    // Se a forma ainda está compilando, o metal espera derretido
    waiting = damp(waiting, loaded ? 0 : 1, loaded ? 2.5 : 8, dt);
    const melt = Math.max(
      Math.pow(Math.sin(morph * Math.PI), 0.8),
      birth,
      reduced ? 0 : waiting,
    );
    const program = programs[shown]!;

    const near = pointerInWorld();
    const pull = pointer.seen && near.length < REACH * 2.4 ? 0.27 : 0;

    drop.x = damp(drop.x, near.x, 5, dt);
    drop.y = damp(drop.y, near.y, 5, dt);
    drop.r = damp(drop.r, pull, 3, dt);
    if (pointer.seen) {
      tilt.x = damp(tilt.x, (pointer.x / width) * 2 - 1, 3, dt);
      tilt.y = damp(tilt.y, (pointer.y / height) * 2 - 1, 3, dt);
    }

    const { x, y, unit } = layout();
    const matrix = rotation(from, morph);
    const scale = canvas.width / width;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(at(program, "uCenter"), x * scale, (height - y) * scale);
    gl.uniform1f(at(program, "uUnit"), unit / scale);
    gl.uniform1f(at(program, "uTime"), time);
    gl.uniform1f(at(program, "uMelt"), melt);
    gl.uniformMatrix3fv(at(program, "uRot"), false, matrix);
    gl.uniform4f(
      at(program, "uDrop"),
      ...toLocal(matrix, [drop.x, drop.y, 0.55]),
      drop.r,
    );
    gl.uniform4f(at(program, "uWave"), ...wave.origin, wave.age);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    width = container.clientWidth || 1;
    height = container.clientHeight || 1;
    canvas.width = Math.max(1, Math.round(width * quality));
    canvas.height = Math.max(1, Math.round(height * quality));
    draw(0);
  }

  function adapt(elapsed: number) {
    if (time < 0.5 || elapsed > 250) return;
    samples++;
    if (elapsed > 24) slow++;
    if (samples < 40) return;
    if (slow > 4 && quality > 0.6) {
      quality = Math.max(0.6, quality * 0.85);
      resize();
    }
    samples = slow = 0;
  }

  function loop(now: number) {
    const elapsed = now - previous;

    previous = now;
    adapt(elapsed);
    draw(clamp(elapsed / 1000, 0, 0.05));
    frame = requestAnimationFrame(loop);
  }

  function play() {
    cancelAnimationFrame(frame);
    if (!active || !programs[shown] || reduced || disposed) return;
    previous = performance.now();
    frame = requestAnimationFrame(loop);
  }

  /** Compila uma forma por vez, sem travar a página. */
  function load(shape: number) {
    if (disposed || !gl || shape > last || gl.isContextLost()) return;
    const program = pending ?? compile(gl, shape);

    pending = program;
    if (
      parallel &&
      !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
    ) {
      compileTimer = window.setTimeout(load, 30, shape);

      return;
    }
    pending = null;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const shaders = gl.getAttachedShaders(program) ?? [];

      // eslint-disable-next-line no-console
      console.error(shaders.map((s) => gl.getShaderInfoLog(s)).join("\n"));
      gl.deleteProgram(program);

      return;
    }
    programs[shape] = program;
    if (shape === 0) play();
    if (shape === 0 || reduced) draw(0);
    load(shape + 1);
  }

  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = e.pointerType === "mouse";
  };
  const onDown = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const p = pointerInWorld();

    if (p.length > REACH * 1.3) return;
    const from = clamp(Math.floor(scroll), 0, last - 1);
    const morph = smoothstep(scroll - from, 0.2, 0.8);

    wave.origin = toLocal(rotation(from, morph), [p.x, p.y, 0.4]);
    wave.age = 0;
  };
  const onScroll = () => draw(0);
  const observer = new ResizeObserver(resize);

  observer.observe(container);
  if (reduced) {
    window.addEventListener("scroll", onScroll, { passive: true });
  } else {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
  }
  load(0);

  return {
    /** Pausa o desenho quando a escultura sai da tela. */
    setActive(value: boolean) {
      active = value;
      play();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(compileTimer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      [...programs, pending].forEach((p) => p && gl.deleteProgram(p));
      gl.deleteVertexArray(vao);
      canvas.remove();
    },
  };
}
