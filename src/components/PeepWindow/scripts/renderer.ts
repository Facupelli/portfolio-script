import { PCFShadowMap, PerspectiveCamera, WebGLRenderer } from "three";
import { createScene } from "./scene";
import { updateCamera } from "./camera";
import { bindControls } from "./controls";
import { createLighting } from "./lighting";

export function mountRoom(element: HTMLElement, canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const room = createScene();
  const lighting = createLighting(room);
  const camera = new PerspectiveCamera();
  const root = document.documentElement;
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let blend = Number(root.dataset.theme === "dark");
  let x = 0,
    y = 0,
    last = 0,
    pending = false;
  const target = bindControls(element, request);
  function request() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(render);
    }
  }
  function stage(now: number) {
    return motion ? Math.floor(now / 2550) % 4 : 3;
  }
  function render(now: number) {
    pending = false;
    const dt = Math.min(80, now - last);
    last = now;
    const k = motion ? 1 - Math.exp(-dt / 145) : 1;
    const night = Number(root.dataset.theme === "dark");
    x += (target.x - x) * k;
    y += (target.y - y) * k;
    blend += (night - blend) * k;
    lighting(blend);
    room.screen.map = room.sessions[stage(now)];
    room.ferment(motion ? now : 0, x);
    updateCamera(camera, x, y);
    renderer.render(room.scene, camera);
    if (
      Math.abs(target.x - x) +
        Math.abs(target.y - y) +
        Math.abs(night - blend) >
      0.001
    )
      request();
  }
  function resize() {
    const rect = canvas.getBoundingClientRect(),
      scale = Math.min(2, devicePixelRatio * 1.35);
    renderer.setSize(rect.width * scale, rect.height * scale, false);
  }
  // Draw the first frame before handing the window back for the reveal.
  resize();
  render(performance.now());
  new ResizeObserver(() => {
    resize();
    request();
  }).observe(canvas);
  new MutationObserver(request).observe(root, {
    attributeFilter: ["data-theme"],
  });
  if (motion) {
    let inView = true;
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    }).observe(element);
    // Bubbles are visible only when looking toward the brewery.
    setInterval(() => {
      if (
        inView &&
        !document.hidden &&
        (x > 0.17 ||
          room.screen.map !== room.sessions[stage(performance.now())])
      )
        request();
    }, 100);
  }
}
