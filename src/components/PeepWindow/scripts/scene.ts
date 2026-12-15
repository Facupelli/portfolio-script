import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createMaterials, plain, texture, type Surface } from "./materials";
type Point = [number, number, number];
const V = T.Vector3,
  pi = Math.PI;
export function createScene() {
  const scene = new T.Scene();
  const {
    rnd,
    mat,
    shade,
    oak,
    walnut,
    black,
    cream,
    rust,
    teal,
    gold,
    ink,
    metal,
    wall,
    honey,
    studio,
    glass,
    bottles,
    sessions,
    screen,
  } = createMaterials();
  const world = new T.Group();
  scene.add(world);
  function mesh(
    g: T.BufferGeometry,
    c: Surface,
    x: number,
    y: number,
    z: number,
    parent: T.Object3D = world,
  ) {
    let a = new T.Mesh(g, mat(c));
    a.position.set(x, y, z);
    a.castShadow = a.receiveShadow = true;
    parent.add(a);
    return a;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Surface,
    r = 0,
  ) {
    return mesh(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: Surface,
    b = r,
  ) {
    return mesh(new T.CylinderGeometry(r, b, h, 48), c, x, y, z);
  }
  function ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Surface,
    parent?: T.Object3D,
  ) {
    let a = mesh(new T.SphereGeometry(1, 20, 14), c, x, y, z, parent);
    a.scale.set(w, h, d);
    return a;
  }
  function rod(a: Point, b: Point, r: number, c: Surface) {
    let A = new V(...a),
      B = new V(...b),
      mid = A.clone().lerp(B, 0.5),
      m = cyl(mid.x, mid.y, mid.z, r, A.distanceTo(B), c);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize());
    return m;
  }
  function picture(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: Surface,
  ) {
    let m = mesh(new T.PlaneGeometry(w, h), c, x, y, z);
    m.castShadow = false;
    return m;
  }
  function ao(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    wall = false,
  ) {
    let m = picture(x, y, z, w, d, shade);
    if (!wall) m.rotation.x = -pi / 2;
    m.receiveShadow = false;
  }
  box(0, 4.5, -1.1, 24, 9, 0.2, wall); // One satin honey-oak finish for floorboards and skirting.
  picture(0, 0, 3, 20, 8, honey).rotation.x = -pi / 2;
  const baseboard = box(0, 0.126, -0.949, 20, 0.252, 0.102, honey);
  const uv = baseboard.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.508 + uv.getY(i) * 0.048);
  // Leaves have folded blades and a gently curved tip.
  const foliage = [0x466432, 0x799343, 0x365531, 0x617f3c].map(
    (color) =>
      new T.MeshStandardMaterial({
        color,
        side: T.DoubleSide,
        roughness: 0.72,
      }),
  );
  function blade(
    x: number,
    y: number,
    z: number,
    a: number,
    reach: number,
    lift: number,
    drop: number,
    width: number,
    c: Surface,
  ) {
    const geo = new T.PlaneGeometry(1, 1, 6, 10),
      p = geo.attributes.position,
      t = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = t.getX(i) * 2 - 1,
        v = t.getY(i),
        w = width * Math.sin(pi * v) ** 0.75;
      p.setXYZ(
        i,
        u * w,
        lift * v - drop * v * v + 0.33 * w * Math.abs(u),
        reach * v,
      );
    }
    geo.computeVertexNormals();
    mesh(geo, c, x, y, z).rotation.y = a;
  }
  function plant(x: number, y: number, z: number, s: number) {
    const wide = x < 0;
    ao(x, y + 0.008, z, s * 1.2, s * 0.86);
    const clay = new T.MeshStandardMaterial({
      color: wide ? 0x935339 : 0xe0d2b8,
      roughness: 0.87,
    });
    cyl(x, y + 0.23 * s, z, 0.32 * s, 0.45 * s, clay, 0.235 * s);
    cyl(x, y + 0.44 * s, z, 0.342 * s, 0.068 * s, clay);
    cyl(x, y + 0.477 * s, z, 0.303 * s, 0.016 * s, 0x302113);
    for (let i = 0; i < 21; i++) {
      const k = i / 21,
        reach = (0.11 + 0.55 * k) * s * (0.7 + 0.3 * rnd()),
        lift = s * (0.8 + 0.22 * rnd());
      blade(
        x,
        y + 0.47 * s,
        z,
        i * 2.4,
        reach,
        lift,
        s * (wide ? 0.18 + 0.68 * k : 0.08 + 0.69 * k),
        s * (wide ? 0.146 : 0.079),
        foliage[i % 4],
      );
    }
  }
  function trailingStem() {
    let a: Point = [-1.94, 5.06, -0.48];
    for (let i = 0; i < 10; i++) {
      const b: Point = [
        -2.17 + 0.04 * Math.cos(i),
        4.99 - 0.129 * i,
        -0.135 + 0.025 * Math.sin(i),
      ];
      rod(a, b, 0.011, 0x48592b);
      blade(
        ...b,
        i % 2 ? -1.16 : 1.05,
        0.161,
        0.035,
        0.2,
        0.088,
        foliage[i % 4],
      );
      a = b;
    }
  }
  function books(x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
      let h = 0.48 + rnd() * 0.28,
        w = 0.09 + rnd() * 0.1,
        c = [teal, rust, ink, cream, gold, 0x596749][i % 6];
      box(x + w / 2, y + h / 2, z, w, h, 0.39, c, 0.013);
      for (let k of [0.09, 0.14, h - 0.09])
        box(
          x + w / 2,
          y + k,
          z + 0.198,
          w * 0.84,
          0.013,
          0.009,
          c == cream ? black : cream,
        );
      x += w + 0.01;
    }
  }
  function shelf(x: number, y: number, w: number) {
    box(x, y, -0.6, w, 0.12, 0.78, oak, 0.025);
    ao(x, y - 0.09, -0.984, w * 1.37, 0.59, true);
    for (let d of [-1, 1])
      rod(
        [x + d * w * 0.37, y - 0.43, -0.96],
        [x + d * w * 0.37, y - 0.06, -0.31],
        0.029,
        black,
      );
  }
  // Workbench
  ao(0, 0.003, 0.21, 7, 3.8);
  box(0, 2, 0.15, 5.2, 0.17, 1.83, oak, 0.04);
  // Powder-coated steel tube frames and an inset drawer unit
  const steel = new T.MeshStandardMaterial({
    color: 0x343736,
    metalness: 0.28,
    roughness: 0.5,
  });
  function frame(x1: number, x2: number, z1: number, z2: number, h: number) {
    for (const x of [x1, x2]) {
      for (const z of [z1, z2]) {
        box(x, h / 2, z, 0.089, h, 0.089, steel, 0.009);
        cyl(x, 0.03, z, 0.057, 0.06, black);
        cyl(x, h - 0.082, z + 0.047, 0.017, 0.012, metal).rotation.x = pi / 2;
      }
      for (const y of [0.11, h - 0.06])
        box(x, y, (z1 + z2) / 2, 0.09, 0.092, z2 - z1, steel, 0.009);
    }
    for (const z of [z1, z2])
      box((x1 + x2) / 2, h - 0.06, z, x2 - x1, 0.119, 0.087, steel, 0.009);
    box((x1 + x2) / 2, 0.34, z1, x2 - x1, 0.085, 0.085, steel, 0.008);
  }
  frame(-2.38, 2.38, -0.61, 0.9, 1.92);
  box(1.82, 1.05, 0.115, 1, 1.54, 1.46, steel, 0.025);
  for (let i = 0; i < 3; i++) {
    const y = 0.55 + i * 0.49;
    box(1.82, y, 0.858, 0.964, 0.46, 0.071, walnut, 0.016);
    box(1.82, y + 0.1, 0.916, 0.33, 0.034, 0.062, black, 0.011);
  }
  box(0, 2.103, 0.5, 2.4, 0.033, 1, 0x41443c, 0.014);
  box(0, 2.15, -0.15, 0.82, 0.06, 0.48, black, 0.025);
  box(0, 2.63, -0.24, 0.16, 1.02, 0.12, black);
  box(0, 3.51, -0.19, 2.42, 1.39, 0.12, black, 0.053);
  picture(0, 3.51, -0.126, 2.3, 1.27, screen);
  box(-0.12, 2.16, 0.64, 1.35, 0.074, 0.46, black, 0.027);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 4; j++)
      if (j != 3 || i < 4 || i > 8)
        box(
          -0.72 + i * 0.1,
          2.214,
          0.483 + j * 0.1,
          0.088,
          0.046,
          0.084,
          i == 0 && j == 0 ? rust : j === 3 ? teal : cream,
        );
  box(-0.12, 2.214, 0.783, 0.49, 0.046, 0.084, cream);
  ball(0.89, 2.2, 0.61, 0.117, 0.082, 0.18, cream);
  // Mate, metal rim, yerba and bent bombilla
  const mateX = 1.45;
  ao(mateX, 2.09, 0.82, 0.72, 0.6);
  cyl(mateX, 2.117, 0.82, 0.151, 0.062, walnut);
  ball(mateX, 2.3, 0.82, 0.207, 0.208, 0.207, 0x884923);
  cyl(mateX, 2.439, 0.82, 0.176, 0.07, walnut, 0.155);
  cyl(mateX, 2.484, 0.82, 0.185, 0.046, metal);
  cyl(mateX, 2.51, 0.82, 0.168, 0.012, 0x626226);
  for (let i = 0; i < 56; i++) {
    let a = i * 2.4,
      r = 0.15 * Math.sqrt(rnd());
    ball(
      mateX + r * Math.cos(a),
      2.515 + r * Math.cos(a) * 0.17,
      0.82 + r * Math.sin(a),
      0.018,
      0.013,
      0.015,
      i % 2 ? 0x939347 : 0x6c692d,
    );
  }
  rod([1.41, 2.5, 0.83], [1.58, 2.79, 0.81], 0.019, metal);
  rod([1.58, 2.79, 0.81], [1.69, 2.84, 0.81], 0.02, metal);
  cyl(1.547, 2.734, 0.814, 0.026, 0.038, gold).rotation.z = -0.4;
  function stack(x: number, y: number, z: number, count: number) {
    for (let i = 0; i < count; i++) {
      let a = x + 0.036 * (i % 2),
        b = y + i * 0.136;
      box(a, b + 0.068, z, 0.75, 0.13, 0.51, [ink, rust, teal][i % 3], 0.014);
      box(a, b + 0.068, z + 0.014, 0.72, 0.086, 0.507, cream);
    }
  }
  stack(2.08, 2.09, 0.22, 2);
  const shelfStart = world.children.length;
  shelf(-0.05, 4.55, 4.86); // Two actual spines, kept small enough to read as books at thumbnail size.
  for (const [i, title, bg, fg] of [
    [0, "Computer Networking", "#19354b", "#f5e7c0"],
    [1, "Juego de Tronos", "#833926", "#ffdfa3"],
  ] as const) {
    const x = -0.89 + 0.045 * i,
      y = 4.706 + i * 0.19;
    box(x, y, -0.55, 1.01, 0.187, 0.54, i ? rust : ink, 0.015);
    const spine = plain(
      texture(512, 90, (g, w, h) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.fillStyle = fg;
        g.textAlign = "center";
        g.font = i ? "bold 55px Georgia" : "bold 43px sans-serif";
        g.fillText(title, 256, 61, 438);
        for (let a of [14, 22, 489, 497]) g.fillRect(a, 6, 3, 78);
      }),
    );
    picture(x, y, -0.276, 0.996, 0.177, spine);
  }
  plant(-1.92, 4.61, -0.54, 0.87);
  trailingStem();
  plant(1.93, 4.61, -0.55, 0.56);
  for (const obj of world.children.slice(shelfStart)) obj.position.y += 0.32;
  // Low profile LED lamp
  box(-2.04, 2.12, 0.19, 0.59, 0.063, 0.42, black, 0.028);
  function lampArm(ax: number, ay: number, bx: number, by: number) {
    const length = Math.hypot(bx - ax, by - ay);
    box(
      (ax + bx) / 2,
      (ay + by) / 2,
      0.15,
      0.061,
      length,
      0.083,
      steel,
      0.012,
    ).rotation.z = Math.atan2(ax - bx, by - ay);
  }
  lampArm(-2.06, 2.17, -2.36, 3.07);
  lampArm(-2.36, 3.07, -1.93, 3.84);
  for (const [x, y] of [
    [-2.06, 2.17],
    [-2.36, 3.07],
    [-1.93, 3.84],
  ]) {
    cyl(x, y, 0.15, 0.078, 0.13, black).rotation.x = pi / 2;
    cyl(x, y, 0.222, 0.032, 0.016, metal).rotation.x = pi / 2;
  }
  box(-1.69, 3.81, 0.15, 0.83, 0.069, 0.172, black, 0.021).rotation.z = -0.095;
  const led = new T.MeshBasicMaterial();
  const halo = new T.MeshBasicMaterial({
    map: texture(128, 64, (g) => {
      const a = g.createRadialGradient(64, 32, 0, 64, 32, 32);
      a.addColorStop(0, "#ffdfa0ee");
      a.addColorStop(0.36, "#ffb56355");
      a.addColorStop(1, "#ffb56300");
      g.fillStyle = a;
      g.fillRect(0, 0, 128, 64);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  picture(-1.69, 3.744, 0.268, 2.58, 0.39, halo).rotation.z = -0.095;
  box(-1.69, 3.775, 0.15, 0.775, 0.017, 0.145, led).rotation.z = -0.095;
  // Mesh task chair facing the monitor at a slight angle
  const chairStart = world.children.length;
  const polymer = new T.MeshStandardMaterial({
    color: 0x222426,
    roughness: 0.49,
  });
  const trim = new T.MeshStandardMaterial({ color: 0x3c3e40, roughness: 0.44 });
  function rail(nodes: Point[], r: number, material = polymer, loop = false) {
    const path = new T.CatmullRomCurve3(
      nodes.map((p) => new V(...p)),
      loop,
      "centripetal",
    );
    mesh(
      new T.TubeGeometry(path, loop ? 80 : 24, r, 8, loop),
      material,
      0,
      0,
      0,
    );
  }
  for (let i = 0; i < 5; i++) {
    const a = i * pi * 0.4 + 0.18,
      x = 0.8 * Math.sin(a),
      z = 0.8 * Math.cos(a);
    rail(
      [
        [0, 0.32, 0],
        [x * 0.52, 0.282, z * 0.52],
        [x, 0.195, z],
      ],
      0.052,
    );
    cyl(x, 0.166, z, 0.042, 0.112, polymer);
    for (let side of [-1, 1]) {
      const wheel = cyl(x + side * 0.045, 0.085, z, 0.084, 0.064, polymer);
      wheel.rotation.z = pi / 2;
      cyl(x + side * 0.079, 0.085, z, 0.038, 0.009, trim).rotation.z = pi / 2;
    }
    ao(x, 0.005, z, 0.4, 0.29);
  }
  ao(0, 0.003, 0, 2.16, 1.66);
  cyl(0, 0.46, 0, 0.113, 0.41, polymer);
  cyl(0, 0.745, 0, 0.064, 0.26, metal);
  box(0, 0.88, 0, 0.64, 0.16, 0.57, polymer, 0.07);
  box(0, 0.989, -0.06, 1.24, 0.147, 1.02, polymer, 0.07);
  box(0, 1.09, -0.1, 1.29, 0.18, 1.13, 0x303034, 0.085);
  for (const d of [-1, 1]) {
    rail(
      [
        [0.43 * d, 0.955, 0.08],
        [0.64 * d, 1, 0.08],
        [0.695 * d, 1.25, 0.08],
        [0.695 * d, 1.51, 0.08],
      ],
      0.051,
    );
    box(0.695 * d, 1.545, 0.035, 0.176, 0.09, 0.59, polymer, 0.044);
  }
  // A bowed fabric surface with a narrower waist and rounded shoulders
  function back(u: number, v: number): Point {
    const w =
      0.485 +
      0.119 * v +
      0.04 * Math.cos(2 * pi * v) -
      0.065 * Math.pow(Math.abs(v * 2 - 1), 14);
    return [
      w * u,
      1.15 + 1.39 * v - 0.085 * (2 * v - 1) * Math.pow(u, 8),
      0.49 + 0.242 * v - 0.115 * u * u - 0.08 * Math.sin(v * pi * 1.65),
    ];
  }
  const grid = new T.PlaneGeometry(1, 1, 32, 36);
  const border: Point[] = [];
  for (let i = 0; i < grid.attributes.position.count; i++) {
    const u = grid.attributes.uv.getX(i) * 2 - 1,
      v = grid.attributes.uv.getY(i);
    grid.attributes.position.setXYZ(i, ...back(u, v));
  }
  grid.computeVertexNormals();
  const weave = texture(512, 512, (g, w, h) => {
    g.fillStyle = "#18191bc0";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 512; i += 8) {
      g.fillStyle = "#101113df";
      g.fillRect(i, 0, 3, 512);
      g.fillRect(0, i, 512, 2);
      g.fillStyle = "#575759ab";
      g.fillRect(i + 3, 0, 1, 512);
    }
  });
  mesh(
    grid,
    new T.MeshStandardMaterial({
      map: weave,
      transparent: true,
      opacity: 0.62,
      side: T.DoubleSide,
      depthWrite: false,
      roughness: 0.91,
    }),
    0,
    0,
    0,
  );
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 24; j++) {
      const t = j / 24;
      border.push(
        [back(t * 2 - 1, 0), back(1, t), back(1 - t * 2, 1), back(-1, 1 - t)][
          i
        ],
      );
    }
  rail(border, 0.043, polymer, true);
  for (const d of [-1, 1]) {
    rail(
      [
        [0, 0.9, 0.15],
        [0.14 * d, 0.94, 0.56],
        [0.35 * d, 1.14, 0.603],
        [0.49 * d, 1.49, 0.365],
      ],
      0.045,
    );
  }
  rail(
    [
      [-0.5, 1.49, 0.37],
      [-0.31, 1.51, 0.502],
      [0, 1.52, 0.56],
      [0.31, 1.51, 0.502],
      [0.5, 1.49, 0.37],
    ],
    0.053,
  );
  box(0, 1.51, 0.57, 0.31, 0.129, 0.061, trim, 0.03);
  const chair = new T.Group();
  world.children.slice(chairStart).forEach((o) => chair.add(o));
  chair.position.set(-0.32, 0, 1.96);
  chair.rotation.y = -0.51;
  world.add(chair);
  // Cinema wall
  function print(
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    colors: string[],
  ) {
    let art = plain(
      texture(480, 680, (g, W, H) => {
        g.fillStyle = colors[0];
        g.fillRect(0, 0, W, H);
        g.fillStyle = colors[1];
        g.beginPath();
        g.arc(262, 274, 148, 0, pi * 2);
        g.fill();
        for (let i = 0; i < 3; i++) {
          g.fillStyle = colors[2 + i];
          g.beginPath();
          g.moveTo(0, 650);
          for (let j = 0; j < 32; j++)
            g.lineTo(
              j * 16,
              320 + 86 * i + 78 * Math.sin(j * 0.16 + 3 * i) + rnd() * 40,
            );
          g.lineTo(480, 680);
          g.lineTo(0, 680);
          g.fill();
        }
        g.fillStyle = colors[4];
        g.font = "bold 64px Georgia";
        g.textAlign = "center";
        g.fillText(title, 240, 94, 421);
        g.fillStyle = colors[0];
        g.font = "16px sans-serif";
        g.fillText("C I N E    •    3 5   M M", 240, 638);
        g.beginPath();
        g.arc(244, 481, 9, 0, 7);
        g.fill();
        g.fillRect(238, 489, 13, 35);
      }),
    );
    ao(x, y - 0.06, -0.982, w * 1.62, h * 1.44, true);
    box(x, y, -0.92, w + 0.15, h + 0.15, 0.125, black);
    box(x, y, -0.855, w + 0.07, h + 0.07, 0.02, cream);
    picture(x, y, -0.84, w, h, art);
  }
  print(-5.68, 4.29, 1.76, 2.5, "D U N E", [
    "#f4c77f",
    "#cc5327",
    "#da8344",
    "#a94928",
    "#30202a",
  ]);
  print(-3.36, 4.74, 1.04, 1.49, "SOLARIS", [
    "#f4dab2",
    "#d16a4a",
    "#679799",
    "#24636e",
    "#152d3a",
  ]);
  function speaker(x: number, y: number, z: number, s: number) {
    ao(x, y + 0.003, z, 1.34 * s, 0.84 * s);
    box(x, y + 0.51 * s, z, 0.72 * s, 1.02 * s, 0.54 * s, 0x282624, 0.033 * s);
    for (const [h, r] of [
      [0.35, 0.272],
      [0.805, 0.117],
    ]) {
      const Y = y + h * s,
        Z = z + 0.274 * s;
      cyl(x, Y, Z, r * s, 0.033 * s, 0x111214).rotation.x = pi / 2;
      mesh(
        new T.TorusGeometry(r * s * 0.88, 0.017 * s, 8, 48),
        0x514e46,
        x,
        Y,
        Z + 0.022 * s,
      );
      cyl(
        x,
        Y,
        Z + 0.037 * s,
        r * 0.8 * s,
        0.033 * s,
        0x393936,
        r * 0.46 * s,
      ).rotation.x = pi / 2;
      ball(
        x,
        Y,
        Z + 0.046 * s,
        r * 0.39 * s,
        r * 0.39 * s,
        r * 0.16 * s,
        0x17181a,
      );
    }
  }
  function amp(x: number, y: number, z: number, w: number) {
    box(x, y + 0.146, z, w, 0.29, 0.432, ink, 0.02);
    for (let i of [-1, 1])
      cyl(
        x + i * (w / 2 - 0.144),
        y + 0.144,
        z + 0.23,
        0.076,
        0.05,
        metal,
      ).rotation.x = pi / 2;
    box(x, y + 0.15, z + 0.22, w - 0.52, 0.102, 0.012, 0x121212);
    for (let i = 0; i < 7; i++)
      box(
        x + (i - 3) * 0.045,
        y + 0.15,
        z + 0.23,
        0.019,
        0.016 + 0.041 * rnd(),
        0.01,
        new T.MeshBasicMaterial({ color: 0xffb565 }),
      );
  }
  books(0.42, 4.93, -0.54, 5);
  box(-5.27, 0.635, -0.273, 2.76, 1.27, 1.076, walnut, 0.03);
  box(-5.27, 0.636, 0.275, 2.56, 1.042, 0.021, 0x271b13);
  box(-5.27, 1.29, -0.25, 2.86, 0.11, 1.17, oak, 0.03);
  for (let i = 0; i < 12; i++)
    box(-6.48 + i * 0.056, 0.64, 0.303, 0.033, 1.07, 0.067, oak);
  amp(-5.16, 0.126, 0.093, 1.08);
  amp(-5.16, 0.657, 0.093, 1.08);
  box(-5.18, 0.592, 0.31, 1.2, 0.072, 0.06, oak);
  for (let i = 0; i < 10; i++)
    box(
      -4.56 + i * 0.051,
      0.574,
      0.284,
      0.043,
      0.891 + 0.053 * rnd(),
      0.072,
      [teal, cream, rust, ink, gold][i % 5],
    );
  speaker(-4.52, 1.35, -0.12, 1.08);
  amp(-5.94, 1.35, -0.13, 1.08);
  stack(-5.92, 1.65, -0.13, 2);
  // Perforated padel racket
  const racket = new T.Group();
  world.add(racket);
  racket.scale.setScalar(0.47);
  racket.position.set(-3.91, 0.018, 0.75);
  racket.rotation.z = 0.33;
  racket.rotation.x = -0.335;
  function local(m: T.Mesh) {
    racket.add(m);
    return m;
  }
  local(cyl(0, 0.46, 0, 0.091, 0.91, ink));
  local(cyl(0, 0.054, 0, 0.117, 0.1, rust));
  for (let i = 0; i < 10; i++)
    local(cyl(0, 0.13 + i * 0.076, 0, 0.092, 0.014, cream));
  for (let d of [-1, 1])
    local(rod([0, 0.85, 0], [d * 0.33, 1.4, 0], 0.079, teal));
  let face = new T.Shape();
  face.absellipse(0, 0, 0.63, 0.76, 0, pi * 2, false, 0);
  for (let i = -4; i <= 4; i++)
    for (let j = -5; j <= 5; j++)
      if ((i / 4.65) ** 2 + (j / 5.55) ** 2 < 1) {
        let hole = new T.Path();
        hole.absarc(i * 0.116, j * 0.117, 0.032, 0, pi * 2, true);
        face.holes.push(hole);
      }
  local(
    mesh(
      new T.ExtrudeGeometry(face, {
        depth: 0.128,
        bevelEnabled: false,
        curveSegments: 7,
      }),
      teal,
      0,
      1.99,
      -0.064,
    ),
  );
  let rim = local(
    mesh(new T.TorusGeometry(0.637, 0.038, 8, 50), rust, 0, 1.99, 0),
  );
  rim.scale.y = 1.19;
  for (let d of [-1, 1])
    local(rod([d * 0.43, 1.68, 0.068], [0, 1.4, 0.068], 0.032, cream));
  ao(-4.08, 0.004, 0.62, 0.78, 0.49);
  for (let i = 0; i < 2; i++) {
    let x = -3.52 + i * 0.225,
      z = 0.64 + i * 0.117;
    ao(x, 0.003, z, 0.34, 0.33);
    ball(x, 0.101, z, 0.102, 0.102, 0.102, 0xd0d945);
    mesh(new T.TorusGeometry(0.087, 0.005, 6, 24), cream, x, 0.101, z + 0.052);
  }
  // Spherical football panels. Each pentagon is centered on an icosahedron vertex.
  function football(x: number, z: number) {
    const ico = new T.IcosahedronGeometry(1),
      attr = ico.attributes.position;
    const dirs: T.Vector3[] = [];
    for (let i = 0; i < attr.count; i++) {
      const v = new V().fromBufferAttribute(attr, i).normalize();
      if (!dirs.some((u) => u.distanceToSquared(v) < 0.0001)) dirs.push(v);
    }
    const panels = new T.SphereGeometry(0.301, 80, 54);
    const pos = panels.attributes.position,
      colors = [];
    const navy = new T.Color(0x163454),
      sky = new T.Color(0x6cc9f3),
      white = new T.Color(0xeee5cc);
    for (let i = 0; i < pos.count; i++) {
      const d = new V().fromBufferAttribute(pos, i).normalize();
      const [a, b] = dirs.map((u) => d.dot(u)).sort((a, b) => b - a);
      const edge = a - b;
      const col = edge > 0.246 ? navy : edge > 0.186 ? sky : white;
      colors.push(col.r, col.g, col.b);
    }
    panels.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    mesh(
      panels,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }),
      x,
      0.301,
      z,
    ).rotation.set(0.19, 0.39, 0.27);
    ao(x, 0.006, z, 0.98, 0.77);
    ao(x, 0.008, z, 0.61, 0.52);
  }
  football(-1.72, 1.33);

  // Home brewery
  function bottle(x: number, y: number, z: number, s: number, c: Surface) {
    ao(x, y + 0.005, z, s * 0.46, s * 0.41);
    cyl(x, y + 0.24 * s, z, s * 0.139, 0.48 * s, bottles);
    cyl(x, y + 0.534 * s, z, 0.061 * s, 0.12 * s, bottles, 0.139 * s);
    cyl(x, y + 0.68 * s, z, 0.061 * s, 0.19 * s, bottles);
    cyl(x, y + 0.79 * s, z, 0.077 * s, 0.052 * s, gold);
    cyl(x, y + 0.245 * s, z, 0.142 * s, 0.267 * s, c);
    cyl(x, y + 0.28 * s, z, 0.144 * s, 0.044 * s, rust);
  }
  shelf(4.77, 5.01, 3.28);
  for (let i = 0; i < 5; i++)
    bottle(3.56 + i * 0.342, 5.07, -0.58, 0.93, i % 2 ? gold : cream);
  box(4.97, 1.55, 0.05, 3.56, 0.18, 1.67, oak, 0.035);
  frame(3.34, 6.6, -0.61, 0.72, 1.46);
  box(4.98, 0.32, 0.03, 3.52, 0.12, 1.55, oak);
  for (let i = 0; i < 8; i++)
    bottle(3.66 + i * 0.375, 0.38, 0.2, 0.96, i % 2 ? cream : teal);
  for (let y of [0.49, 0.78]) box(4.94, y, 0.52, 3.18, 0.058, 0.052, steel);
  // Amber glass carboy with foam, stopper and airlock
  const amber = new T.MeshStandardMaterial({
    map: texture(512, 128, (g, w, h) => {
      const a = g.createLinearGradient(0, 0, w, 0);
      for (const [k, c] of [
        [0, "#92400d"],
        [0.26, "#893008"],
        [0.36, "#cf651d"],
        [0.39, "#ffa747"],
        [0.405, "#c66217"],
        [0.51, "#ad470d"],
        [0.59, "#cd5e12"],
        [0.62, "#84350e"],
        [1, "#92400d"],
      ] as const)
        a.addColorStop(k, c);
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
    }),
    roughness: 0.22,
  });
  ao(4, 1.648, 0.07, 1.85, 1.42);
  // Opaque back wall and translucent liquid let real depth testing hide bubbles behind the paper.
  amber.side = T.BackSide;
  const beer = new T.MeshStandardMaterial({
    color: 0xcd660f,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    roughness: 0.23,
  });
  mesh(
    new T.CylinderGeometry(0.632, 0.632, 1.35, 64, 1, true),
    amber,
    4,
    2.32,
    0.05,
  );
  mesh(
    new T.CylinderGeometry(0.638, 0.638, 1.35, 64, 1, true),
    beer,
    4,
    2.32,
    0.05,
  );
  cyl(4, 1.665, 0.05, 0.638, 0.04, 0x813607);
  cyl(4, 3.003, 0.05, 0.624, 0.059, 0xf6cd81, 0.634);
  const contour = [
    [0.616, 1.65],
    [0.648, 1.72],
    [0.648, 2.96],
    [0.635, 3.07],
    [0.58, 3.18],
    [0.49, 3.265],
    [0.275, 3.406],
    [0.208, 3.49],
    [0.193, 3.55],
    [0.193, 3.685],
    [0.22, 3.7],
    [0.22, 3.745],
  ].map(([r, h]) => new T.Vector2(r, h));
  mesh(new T.LatheGeometry(contour, 64), glass, 4, 0, 0.05);
  const neck = new T.MeshStandardMaterial({
    color: 0x806342,
    envMap: studio,
    transparent: true,
    opacity: 0.32,
    side: T.DoubleSide,
    depthWrite: false,
    roughness: 0.21,
  });
  mesh(new T.LatheGeometry(contour.slice(2), 64), neck, 4, 0, 0.05);
  cyl(4, 3.75, 0.05, 0.19, 0.14, cream);
  for (let y of [1.72, 1.79, 2.91])
    mesh(
      new T.TorusGeometry(0.637, 0.018, 8, 64),
      0x884214,
      4,
      y,
      0.05,
    ).rotation.x = pi / 2;
  let path: Point[] = [
    [4, 3.8, 0.05],
    [4, 4.12, 0.05],
    [4.17, 4.12, 0.05],
    [4.17, 3.94, 0.05],
    [4.34, 3.94, 0.05],
    [4.34, 4.28, 0.05],
  ];
  for (let i = 1; i < path.length; i++) rod(path[i - 1], path[i], 0.038, metal);
  cyl(4.34, 4.29, 0.05, 0.075, 0.073, rust);
  const bubbleCount = 22;
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 8),
    new T.MeshBasicMaterial({ color: 0xffcf79 }),
    bubbleCount,
  );
  foam.frustumCulled = false;
  scene.add(foam);
  const bubbles = Array.from({ length: bubbleCount }, (_, i) => ({
    angle: i * 2.4,
    radius: 0.59 * Math.sqrt((i + 0.5) / bubbleCount),
    size: 0.011 + 0.006 * rnd(),
    period: 3300 + rnd() * 2400,
    offset: rnd(),
  }));
  const point = new T.Object3D();
  function ferment(ms: number, viewX: number) {
    // The bubbles are offscreen when looking straight ahead or left.
    foam.visible = viewX > 0;
    if (!foam.visible) return;
    bubbles.forEach((b, i) => {
      const phase = (ms / b.period + b.offset) % 1;
      const angle = b.angle + 0.04 * Math.sin(phase * 8 + i);
      point.position.set(
        4 + b.radius * Math.cos(angle),
        1.697 + phase * 1.27,
        0.05 + b.radius * Math.sin(angle),
      );
      point.scale.setScalar(b.size * Math.min(1, phase * 14, (1 - phase) * 14));
      point.updateMatrix();
      foam.setMatrixAt(i, point.matrix);
    });
    foam.instanceMatrix.needsUpdate = true;
  }
  // Steel kettle
  const kettleStart = world.children.length;
  ao(5.79, 1.65, 0.14, 1.84, 1.5);
  cyl(5.76, 2.28, 0.08, 0.691, 1.27, metal);
  for (let y of [1.7, 2.91]) cyl(5.76, y, 0.08, 0.72, 0.072, black);
  cyl(5.76, 3.01, 0.08, 0.29, 0.15, metal, 0.73);
  cyl(5.76, 3.16, 0.08, 0.125, 0.17, black);
  for (let d of [-1, 1])
    box(5.76 + d * 0.756, 2.72, 0.08, 0.28, 0.085, 0.26, black, 0.025);
  const gaugeStart = world.children.length;
  cyl(5.76, 2.42, 0.79, 0.192, 0.115, black).rotation.x = pi / 2;
  cyl(5.76, 2.42, 0.85, 0.161, 0.02, cream).rotation.x = pi / 2;
  rod([5.76, 2.42, 0.868], [5.83, 2.52, 0.868], 0.013, rust);
  rod([5.76, 1.92, 0.71], [5.76, 1.92, 1.08], 0.065, gold);
  box(5.76, 2.025, 1.01, 0.26, 0.04, 0.056, rust);

  // Face the dial and spout towards the operator beside the desk.
  const axisY = new V(0, 1, 0),
    kettleCenter = new V(5.76, 0, 0.08);
  for (const m of world.children.slice(gaugeStart)) {
    m.position.sub(kettleCenter).applyAxisAngle(axisY, -0.65).add(kettleCenter);
    m.rotateOnWorldAxis(axisY, -0.65);
  }
  for (const m of world.children.slice(kettleStart)) {
    m.position.z -= 0.21;
    m.position.x -= 0.09;
  }
  // Carboy label
  const labelArt = plain(
    texture(288, 200, (g, w, h) => {
      g.fillStyle = "#f4d6a0";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#824728";
      g.lineWidth = 5;
      g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = "#68341d";
      g.textAlign = "center";
      g.font = "bold 48px Georgia";
      g.fillText("PALE ALE", 144, 100);
      g.font = "23px monospace";
      g.fillText("BATCH  07", 144, 145);
    }),
  );
  mesh(
    new T.CylinderGeometry(0.652, 0.652, 0.36, 64, 1, true, -0.82, 0.81),
    labelArt,
    4,
    2.4,
    0.05,
  );
  // Batch meshes so camera movement stays economical
  world.updateMatrixWorld(true);
  const sets = new Map<T.Material, T.BufferGeometry[]>();
  const shadowCasters = new Set<T.Material>();
  world.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    // Each source mesh owns its geometry and is discarded after batching.
    const g: T.BufferGeometry = o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if (o.castShadow) shadowCasters.add(o.material);
    const group = sets.get(o.material) ?? [];
    group.push(g);
    sets.set(o.material, group);
  });
  scene.remove(world);
  for (const [material, geometries] of sets) {
    // Three requires consistent indexing within a batch. Give unindexed
    // shapes sequential indices only when mixed with indexed shapes.
    if (geometries.some((g) => g.index)) {
      for (const g of geometries) {
        if (!g.index) {
          g.setIndex(
            Array.from({ length: g.attributes.position.count }, (_, i) => i),
          );
        }
      }
    }
    const geometry = mergeGeometries(geometries);
    if (!geometry) throw new Error("Incompatible room geometries");
    const batch = mesh(geometry, material, 0, 0, 0, scene);
    batch.castShadow =
      shadowCasters.has(material) &&
      !material.transparent &&
      !(material instanceof T.MeshBasicMaterial);
    batch.receiveShadow = !material.transparent;
  }
  return {
    scene,
    screen,
    sessions,
    ferment,
    metal,
    glass,
    neck,
    bottles,
    led,
    halo,
  };
}
