import * as T from "three";
export type Surface = number | T.Material;
export function texture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!, w, h);
  let t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function plain(map: T.Texture) {
  return new T.MeshStandardMaterial({ map });
}
export function createMaterials() {
  let seed = 283;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const cache = new Map<number, T.MeshStandardMaterial>();
  function mat(c: Surface) {
    if (typeof c === "object") return c;
    let material = cache.get(c);
    if (!material) {
      material = new T.MeshStandardMaterial({ color: c, roughness: 0.76 });
      cache.set(c, material);
    }
    return material;
  }
  const shadow = texture(128, 128, (g) => {
    let s = g.createRadialGradient(64, 64, 1, 64, 64, 64);
    s.addColorStop(0, "#200e05b0");
    s.addColorStop(1, "#200e0500");
    g.fillStyle = s;
    g.fillRect(0, 0, 128, 128);
  });
  let shade = new T.MeshBasicMaterial({
    map: shadow,
    transparent: true,
    depthWrite: false,
  });
  function grain(base: string) {
    return plain(
      texture(512, 128, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 650; i++) {
          g.strokeStyle = rnd() < 0.55 ? "#51210719" : "#ffe5b017";
          g.lineWidth = rnd() * 1.7;
          let x = rnd() * w,
            y = rnd() * h;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + 100, y + rnd() * 7 - 3, x + rnd() * 400, y);
          g.stroke();
        }
      }),
    );
  }
  const oak = grain("#b87844"),
    walnut = grain("#76462d"),
    black = 0x252629,
    cream = 0xf1dfbc,
    rust = 0xb44f2e,
    teal = 0x275454,
    gold = 0xe0a044,
    ink = 0x17212a,
    metal = new T.MeshStandardMaterial({
      color: 0xacb3ad,
      metalness: 0.37,
      roughness: 0.38,
    });
  // Fine lime plaster. Separate the surface noise from the prop layout.
  const plaster = texture(2048, 768, (g, w, h) => {
    const wash = g.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, "#c9b199");
    wash.addColorStop(0.48, "#f6ebdc");
    wash.addColorStop(0.8, "#ecddca");
    wash.addColorStop(1, "#cbb195");
    g.fillStyle = wash;
    g.fillRect(0, 0, w, h);
    let state = 53;
    const noise = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    g.save();
    g.globalCompositeOperation = "soft-light";
    g.imageSmoothingQuality = "high";
    for (const [size, amount] of [
      [150, 0.14],
      [54, 0.09],
      [21, 0.07],
      [9, 0.1],
      [3, 0.16],
      [1, 0.24],
    ]) {
      const patch = document.createElement("canvas");
      patch.width = Math.ceil(w / size);
      patch.height = Math.ceil(h / size);
      const c = patch.getContext("2d")!,
        pixels = c.createImageData(patch.width, patch.height);
      const data = pixels.data;
      for (let i = 0; i < data.length; i += 4) {
        const value = 32 + noise() * 192;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255;
      }
      c.putImageData(pixels, 0, 0);
      g.globalAlpha = amount;
      g.drawImage(patch, 0, 0, w, h);
    }
    g.restore();
  });
  const wall = new T.MeshStandardMaterial({
    map: plaster,
    roughness: 0.98,
    bumpMap: plaster,
    bumpScale: 0.007,
  });
  // Continue at the same procedural seed as the previous room.
  seed = 2123947621;

  const honey = plain(
    texture(2048, 1024, (g, w, h) => {
      const colors = [
        "#dda46c",
        "#e1aa72",
        "#d9a16b",
        "#e9b780",
        "#dfaa77",
        "#e5ae73",
      ];
      g.fillStyle = "#9e683f";
      g.fillRect(0, 0, w, h);
      for (let row = 0; row < 16; row++) {
        let y = row * 64;
        for (let x = -Math.floor(rnd() * 420); x < w;) {
          const len = 300 + Math.floor(rnd() * 250);
          g.save();
          g.beginPath();
          g.rect(x, y, len - 1.2, 62.6);
          g.clip();
          g.fillStyle = colors[Math.floor(rnd() * colors.length)];
          g.fillRect(x, y, len, 64);
          let curl = rnd() * 4,
            phase = rnd() * 6;
          for (let i = 0; i < 88; i++) {
            const v = y + 64 * rnd(),
              u = x + len * rnd();
            g.strokeStyle = i % 3 ? "#75360b14" : "#fff4bf38";
            g.lineWidth = 0.3 + rnd() * 1.7;
            g.beginPath();
            for (let j = 0; j < 18; j++)
              g.lineTo(
                u + j * 18,
                v + curl * Math.sin((u + j * 18) / 69 + phase),
              );
            g.stroke();
          }
          g.fillStyle = "#fff0c26b";
          g.fillRect(x, y, len, 1.8);
          g.restore();
          x += len;
        }
      }
    }),
  );
  honey.roughness = 0.55;
  seed = 2123947621;
  // A small environment map supplies window and shelf reflections.
  const studio = texture(512, 256, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    for (const [at, c] of [
      [0, "#66503a"],
      [0.36, "#987960"],
      [0.49, "#2a2622"],
      [0.62, "#907e68"],
      [1, "#dbc6ae"],
    ] as const)
      sky.addColorStop(at, c);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const x = i * 128;
      g.fillStyle = "#171717";
      g.fillRect(x + 2, 80, 18, 106);
      g.fillStyle = "#fffbec";
      g.fillRect(x + 24, 96, 13, 86);
      g.fillRect(x + 40, 96, 5, 86);
      g.fillStyle = "#dbedff";
      g.fillRect(x + 82, 93, 8, 89);
    }
  });
  studio.mapping = T.EquirectangularReflectionMapping;
  metal.envMap = studio;
  metal.roughness = 0.24;
  metal.metalness = 0.81;
  metal.color.set(0xd9dbd9);
  const glass = new T.MeshStandardMaterial({
    envMap: studio,
    color: 0xf6ead3,
    metalness: 0.92,
    roughness: 0.115,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const bottles = new T.MeshStandardMaterial({
    envMap: studio,
    color: 0x532107,
    roughness: 0.18,
    metalness: 0.12,
  });

  // A small simulated coding session. The two panes straddle the window mullion.
  function session(stage: number) {
    const map = texture(820, 450, (g, w, h) => {
      g.fillStyle = "#111c26";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#182735";
      g.fillRect(0, 0, w, 62);
      function text(
        s: string,
        x: number,
        y: number,
        size: number,
        color: string,
      ) {
        g.font = "600 " + size + "px monospace";
        g.fillStyle = color;
        g.fillText(s, x, y);
      }
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(28 + i * 27, 31, 8, 0, 7);
        g.fillStyle = ["#ec967b", "#f5c976", "#78d5af"][i];
        g.fill();
      }
      text("DEPIQO", 125, 43, 31, "#bed3df");
      text(stage === 3 ? "REVIEW" : "AGENT", 508, 43, 31, "#f7be7c");
      text("Fix booking", 22, 120, 41, "#e5f0f5");
      text("overlap", 22, 168, 41, "#e5f0f5");
      const steps = ["Read files", "Edit guard", "Run tests"];
      steps.forEach((task, i) => {
        const color =
          i < stage ? "#7addac" : i === stage ? "#f4c986" : "#617889";
        text(
          i < stage ? "✓" : i === stage ? ">" : "·",
          24,
          244 + 68 * i,
          35,
          color,
        );
        text(task, 74, 244 + 68 * i, 32, color);
      });
      text("rental.ts", 485, 118, 34, "#bcd9ed");
      if (stage === 0) {
        text("Reading…", 485, 206, 32, "#ecc58b");
        for (let i = 0; i < 5; i++) {
          g.fillStyle = "#516d83";
          g.fillRect(
            490 + (i % 3) * 16,
            246 + i * 29,
            160 + ((i * 37) % 108),
            10,
          );
        }
      } else {
        for (let i = 0; i < 2; i++) {
          g.fillStyle = i ? "#17433c" : "#4a2b33";
          g.fillRect(479, 148 + 78 * i, 324, 68);
          text(
            i ? "+ a < end" : "- a <= end",
            490,
            195 + 78 * i,
            37,
            i ? "#8ee4ac" : "#ff998e",
          );
        }
        text(
          ["", "1 edit", "Testing…", "12 passed"][stage],
          485,
          382,
          39,
          stage === 3 ? "#80e8b3" : "#f4c986",
        );
      }
    });
    return map;
  }
  const sessions = [0, 1, 2, 3].map(session);
  const screen = new T.MeshBasicMaterial({ map: sessions[3] });
  return {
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
  };
}
