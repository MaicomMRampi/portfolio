import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * A pilha 3D do portfólio: interface, servidor, dados e deploy.
 *
 * `getProgress` devolve o scroll medido em painéis:
 * 0 = abertura, 1..4 = uma camada em foco, 5 = pilha fechada.
 */
type Options = {
  getProgress: () => number;
  reduced: boolean;
};

type Vec3 = [number, number, number];
type Layer = { group: THREE.Group; tick: (time: number, dt: number) => void };

const C = {
  silver: "#e8e8ea",
  steel: "#85858c",
  graphite: "#2e2e32",
  carbon: "#141416",
  azure: "#2f6dff",
};

const { lerp, clamp, smoothstep, damp } = THREE.MathUtils;

const materials = new Map<string, THREE.MeshStandardMaterial>();

function material(color: string) {
  let m = materials.get(color);

  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.45,
      roughness: 0.32,
    });
    materials.set(color, m);
  }

  return m;
}

function add(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: string,
  position: Vec3 = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry, material(color));

  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

function box(
  parent: THREE.Object3D,
  color: string,
  [w, h, d]: Vec3,
  position?: Vec3,
  radius = 0.05,
) {
  const geometry = new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, h / 2));

  return add(parent, geometry, color, position);
}

function slab(color: string) {
  const group = new THREE.Group();

  box(group, color, [4, 0.3, 4], undefined, 0.14);

  return group;
}

/** Uma tela com menu, destaque, gráfico vivo e botão. */
function interfaceLayer(): Layer {
  const group = slab(C.silver);

  box(group, C.carbon, [3.5, 0.12, 0.4], [0, 0.2, -1.6]);
  [C.azure, C.steel, C.silver].forEach((c, i) =>
    box(group, c, [0.13, 0.08, 0.13], [-1.55 + i * 0.22, 0.28, -1.6], 0.04),
  );
  box(group, C.steel, [0.8, 0.1, 2.9], [-1.35, 0.2, 0.25]);
  for (let i = 0; i < 4; i++) {
    const color = i === 0 ? C.azure : C.silver;

    box(group, color, [0.55, 0.06, 0.16], [-1.35, 0.27, -0.85 + i * 0.38]);
  }
  box(group, C.graphite, [2.5, 0.14, 1.8], [0.45, 0.21, -0.3]);
  box(group, C.azure, [1.2, 0.2, 0.5], [-0.2, 0.25, 1.25], 0.1);
  box(group, C.steel, [1.1, 0.12, 0.5], [1.1, 0.21, 1.25], 0.06);

  const heights = [0.45, 0.75, 0.55, 1, 0.7];
  const bars = heights.map((_, i) =>
    box(
      group,
      i === 3 ? C.azure : C.silver,
      [0.26, 1, 0.26],
      [-0.4 + i * 0.42, 0, -0.3],
    ),
  );

  return {
    group,
    tick: (time) =>
      bars.forEach((bar, i) => {
        const h = heights[i] * (0.8 + 0.2 * Math.sin(time * 1.4 + i * 0.9));

        bar.scale.y = h;
        bar.position.y = 0.27 + h / 2;
      }),
  };
}

/** Três lâminas com LEDs piscando em ritmos diferentes. */
function serverLayer(): Layer {
  const group = slab(C.graphite);
  const on = new THREE.Color("#6ea0ff");
  const off = new THREE.Color("#2a2a30");
  const ledGeometry = new THREE.SphereGeometry(0.07, 16, 12);
  const leds: THREE.MeshBasicMaterial[] = [];

  [-1.15, 0, 1.15].forEach((z) => {
    box(group, C.carbon, [3.3, 0.5, 0.8], [0, 0.4, z], 0.08);
    box(group, C.steel, [2, 0.06, 0.5], [0.45, 0.67, z]);
    for (let i = 0; i < 6; i++) {
      box(group, C.carbon, [0.14, 0.04, 0.38], [-0.35 + i * 0.32, 0.7, z], 0.02);
    }
    for (let i = 0; i < 3; i++) {
      const led = new THREE.MeshBasicMaterial({ color: on, toneMapped: false });
      const mesh = new THREE.Mesh(ledGeometry, led);

      mesh.position.set(-1.4 + i * 0.24, 0.68, z);
      group.add(mesh);
      leds.push(led);
    }
  });

  return {
    group,
    tick: (time) =>
      leds.forEach((led, i) => {
        const lit = Math.sin(time * (2 + (i % 5)) + i * 1.7) > -0.2;

        led.color.copy(lit ? on : off);
      }),
  };
}

/** Cilindros de banco cujos discos sobem e assentam. */
function dataLayer(): Layer {
  const group = slab(C.azure);
  const databases = [
    { x: -0.95, z: -0.75, r: 0.72, n: 3, color: C.silver },
    { x: 0.95, z: -0.55, r: 0.72, n: 2, color: C.carbon },
    { x: -0.55, z: 1.05, r: 0.6, n: 2, color: C.graphite },
    { x: 1.05, z: 1.1, r: 0.5, n: 1, color: C.silver },
  ].map(({ x, z, r, n, color }) => {
    const geometry = new THREE.CylinderGeometry(r, r, 0.3, 48);

    return Array.from({ length: n }, () => add(group, geometry, color, [x, 0, z]));
  });

  return {
    group,
    tick: (time) =>
      databases.forEach((disks, i) => {
        const lift = Math.max(0, Math.sin(time * 1.2 - i * 1.3)) * 0.12;

        disks.forEach((disk, n) => {
          disk.position.y = 0.32 + n * (0.36 + lift);
        });
      }),
  };
}

/** Um grafo de commits com um branch que volta para a main. */
function deployLayer(): Layer {
  const group = slab(C.steel);
  const main = new THREE.CylinderGeometry(0.07, 0.07, 3, 16);
  const commit = new THREE.SphereGeometry(0.2, 32, 24);
  const branch = new THREE.CatmullRomCurve3(
    [
      [-0.95, 0.6],
      [-0.45, -0.5],
      [0.15, -0.8],
      [0.65, -0.4],
      [1, 0.6],
    ].map(([x, z]) => new THREE.Vector3(x, 0.36, z)),
  );

  add(group, main, C.carbon, [0, 0.36, 0.6]).rotation.z = Math.PI / 2;
  add(group, new THREE.TubeGeometry(branch, 64, 0.07, 12), C.azure);
  [-1.5, -0.95, 0, 1, 1.5].forEach((x) =>
    add(group, commit, C.silver, [x, 0.38, 0.6]),
  );
  [0.32, 0.55].forEach((t) => {
    const p = branch.getPoint(t);

    add(group, commit, C.azure, [p.x, p.y, p.z]);
  });
  const cone = new THREE.ConeGeometry(0.5, 0.85, 3).toNonIndexed();

  cone.computeVertexNormals();
  const pyramid = add(group, cone, C.carbon, [1.25, 0.62, -1.2]);

  return {
    group,
    tick: (_, dt) => {
      pyramid.rotation.y += dt * 0.9;
    },
  };
}

export function createStackScene(
  container: HTMLElement,
  { getProgress, reduced }: Options,
) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 80);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);

  room.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.6;

  const sun = new THREE.DirectionalLight("#ffffff", 2.6);

  sun.position.set(-5, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 9,
    bottom: -9,
    far: 34,
  });
  scene.add(sun);

  const root = new THREE.Group();
  const layers = [interfaceLayer(), serverLayer(), dataLayer(), deployLayer()];
  const last = layers.length - 1;

  scene.add(root);
  layers.forEach((layer) => root.add(layer.group));

  // Cabos entre as camadas, com pacotes de dados subindo e descendo
  const corners = [
    [-1.38, -1.38],
    [1.38, -1.38],
    [1.38, 1.38],
    [-1.38, 1.38],
  ];
  const cables = new THREE.Group();
  const cableGeometry = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  const cableMaterial = new THREE.MeshBasicMaterial({ color: C.steel });

  corners.forEach(([x, z]) => {
    const cable = new THREE.Mesh(cableGeometry, cableMaterial);

    cable.position.set(x, 0, z);
    cables.add(cable);
  });
  root.add(cables);

  const packetGeometry = new THREE.SphereGeometry(0.085, 16, 12);
  const packetMaterials = ["#5c93ff", "#ffffff"].map(
    (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }),
  );
  const packets = Array.from({ length: 12 }, (_, i) => {
    const mesh = new THREE.Mesh(packetGeometry, packetMaterials[i % 3 ? 1 : 0]);

    root.add(mesh);

    return mesh;
  });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = getProgress();
  let width = 1;
  let height = 1;
  let time = 0;
  let previous = 0;
  let frame = 0;

  function update(dt: number) {
    time += dt;
    const age = reduced ? 99 : time;

    scroll = reduced
      ? Math.round(getProgress())
      : damp(scroll, getProgress(), 6, dt);
    pointer.x = damp(pointer.x, pointer.tx, 4, dt);
    pointer.y = damp(pointer.y, pointer.ty, 4, dt);

    // Cada camada tem um platô: a câmera para nela antes de seguir
    const raw = clamp(scroll - 1, 0, last);
    const current = Math.floor(raw) + smoothstep(raw % 1, 0.2, 0.8);
    const opening = smoothstep(scroll, 0, 1);
    const closing = smoothstep(scroll, last + 1, last + 2);
    const focus = opening * (1 - closing);
    const gap = lerp(lerp(1.5, 4.3, opening), 1.12, closing);

    layers.forEach(({ group, tick }, i) => {
      const t = clamp((age - 0.15 - (last - i) * 0.16) / 1.1, 0, 1);
      const drop = Math.pow(1 - t, 3) * 9;
      const float = reduced ? 0 : Math.sin(time * 0.9 + i * 0.8) * 0.06;

      group.position.y =
        (last / 2 - i) * gap + drop + float * (1 - closing) - 0.2;
      group.rotation.y =
        (i - current) * 0.4 * focus +
        (1 - t) * 1.6 +
        (1 - opening) * (i - 1.5) * 0.07;
      group.visible = t > 0;
      tick(time, dt);
    });

    root.position.y = -(last / 2 - current) * gap * focus;
    root.rotation.y =
      -0.62 +
      pointer.x * 0.3 +
      (reduced ? 0 : Math.sin(time * 0.35) * 0.09) +
      closing * Math.PI * 2;
    root.rotation.x = pointer.y * 0.08;

    const span = gap * last;
    const connected = clamp((age - 1.3) / 0.6, 0, 1);

    cables.scale.y = Math.max(span * connected, 0.001);
    cables.position.y = -0.2;
    packets.forEach((packet, i) => {
      const [x, z] = corners[i % 4];
      const cycle = (time * (0.16 + (i % 3) * 0.05) + i * 0.29) % 1;

      packet.position.set(x, ((i % 2 ? cycle : 1 - cycle) - 0.5) * span - 0.2, z);
      packet.visible = connected === 1 && !reduced;
    });

    // Enquadramento: objeto à direita no desktop, em cima no celular
    const wide = width >= 1024;
    const base = wide ? 17.5 : clamp((17 * height) / width, 24, 38);
    const distance = lerp(base, base * (wide ? 0.86 : 0.8), focus);

    camera.position.set(0, distance * 0.56, distance * 0.83);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(
      width,
      height,
      wide ? -width * 0.21 : 0,
      wide ? -height * 0.02 : height * lerp(0.05, 0.17, opening),
      width,
      height,
    );
  }

  function draw(dt: number) {
    update(dt);
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    draw(Math.min((now - previous) / 1000, 0.05));
    previous = now;
    frame = requestAnimationFrame(loop);
  }

  function resize() {
    width = container.clientWidth || 1;
    height = container.clientHeight || 1;
    camera.aspect = width / height;
    renderer.setSize(width, height);
    draw(0);
  }

  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onScroll = () => draw(0);
  const observer = new ResizeObserver(resize);

  observer.observe(container);
  if (reduced) {
    window.addEventListener("scroll", onScroll, { passive: true });
  } else {
    window.addEventListener("pointermove", onPointer, { passive: true });
  }

  return {
    /** Pausa o desenho quando a pilha sai da tela. */
    setActive(active: boolean) {
      cancelAnimationFrame(frame);
      if (!active || reduced) return;
      previous = performance.now();
      frame = requestAnimationFrame(loop);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        object.material.dispose();
      });
      materials.clear();
      environment.dispose();
      pmrem.dispose();
      sun.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
