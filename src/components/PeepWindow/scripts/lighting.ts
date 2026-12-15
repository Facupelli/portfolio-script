import * as T from "three";
import type { createScene } from "./scene";
type Point = [number, number, number];
export function createLighting({
  scene,
  metal,
  glass,
  neck,
  bottles,
  led,
  screen,
  halo,
}: ReturnType<typeof createScene>) {
  const sky = new T.Color(0xe9f3ff),
    nightSky = new T.Color(0xabbada);
  const hemi = new T.HemisphereLight(sky, 0xffebdc),
    sun = new T.DirectionalLight(0xfff1dd);
  sun.position.set(-7.4, 8, 9);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -6,
    near: 0.1,
    far: 28,
  });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00018;
  sun.shadow.radius = 8;
  scene.add(sun, hemi);
  function beam(
    p: Point,
    t: Point,
    c: number,
    angle: number,
    range: number,
    shadows = false,
  ) {
    const lamp = new T.SpotLight(c, 0, range, angle, 0.72, 1.85);
    lamp.position.set(...p);
    lamp.target.position.set(...t);
    lamp.castShadow = shadows;
    lamp.shadow.mapSize.set(512, 512);
    lamp.shadow.normalBias = 0.012;
    lamp.shadow.bias = -0.00022;
    lamp.shadow.radius = 2;
    scene.add(lamp, lamp.target);
    return lamp;
  }
  const desk = beam(
    [-1.69, 3.71, 0.15],
    [-1.48, 2.07, 0.16],
    0xffc17c,
    0.96,
    3.9,
    true,
  );
  const monitor = beam(
    [0, 3.42, -0.056],
    [0, 2.12, 1.35],
    0x98caff,
    1.35,
    2.8,
    true,
  );
  // A shaft of morning light across the floor near the window.
  const windowLight = beam(
    [-5, 4.8, 6],
    [-1.1, 0, 1.9],
    0xffe3b8,
    0.28,
    11,
    true,
  );
  windowLight.penumbra = 0.35;
  // Soft reflected light from nearby surfaces, separate from the direct beams.
  const bounce = beam(
    [-1.71, 2.54, 0.34],
    [-1.95, 2.65, -0.98],
    0xffaf62,
    1.15,
    3.25,
  );
  const floorBounce = beam(
    [-1.4, 2.1, 1.2],
    [-1.1, 0, 1.8],
    0xffaa58,
    1.1,
    4.5,
  );
  return (n: number) => {
    metal.envMapIntensity = 1.28 - 1.01 * n;
    glass.envMapIntensity = 1.1 - 0.79 * n;
    neck.envMapIntensity = 0.88 - 0.68 * n;
    bottles.envMapIntensity = 1.16 - 0.88 * n;
    hemi.intensity = T.MathUtils.lerp(2.28, 0.095, n);
    hemi.color.lerpColors(sky, nightSky, n);
    sun.intensity = 1.35 * (1 - n);
    windowLight.intensity = 145 * (1 - n);
    desk.intensity = 13 * n;
    monitor.intensity = 2.3 * n;
    bounce.intensity = 2.2 * n;
    floorBounce.intensity = 2.8 * n;
    led.color.setRGB(0.42 + n * 1.45, 0.39 + n * 0.92, 0.34 + n * 0.28);
    screen.color.setScalar(0.86 + 0.18 * n);
    halo.opacity = n * 0.72;
  };
}
