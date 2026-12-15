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
  const hemi = new T.HemisphereLight(0xfff4e8, 0xf4ceb2, 1.55),
    sun = new T.DirectionalLight(0xffd19b, 2.1);
  sun.position.set(-7.4, 5.3, 9);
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
  sun.shadow.radius = 4.85;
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
    [-1.32, 2.07, 0.28],
    0xffbd73,
    1.1,
    3.9,
    true,
  );
  const monitor = beam(
    [0, 3.42, -0.056],
    [0, 2.12, 0.88],
    0x82caff,
    1.25,
    3.5,
    true,
  );
  const roof = beam([0, 7.12, 4.8], [0, 1.8, 0.35], 0xffe7c8, 1.38, 15, true);
  roof.shadow.mapSize.set(1024, 1024);
  // Soft reflected light from nearby surfaces, separate from the direct beams.
  const bounce = beam(
    [-1.71, 2.54, 0.34],
    [-1.83, 3.4, -0.98],
    0xffa353,
    1.15,
    3.25,
  );
  const backlight = beam([0, 3.52, -0.31], [0, 3.55, -1], 0x75b7ff, 1.45, 2.7);
  const warm = new T.Color(0xe7f1ff),
    cool = new T.Color(0x94abda);
  return (n: number) => {
    metal.envMapIntensity = 1.28 - 1.01 * n;
    glass.envMapIntensity = 1.1 - 0.79 * n;
    neck.envMapIntensity = 0.88 - 0.68 * n;
    bottles.envMapIntensity = 1.16 - 0.88 * n;
    hemi.intensity = 1.89 - 1.34 * n;
    hemi.color.lerpColors(warm, cool, n);
    sun.intensity = 2.22 * (1 - n);
    desk.intensity = 11 * n;
    monitor.intensity = 0.32 + 7.6 * n;
    roof.intensity = 10 * n;
    bounce.intensity = 0 + 3.25 * n;
    backlight.intensity = 0.035 + 1.12 * n;
    led.color.setRGB(0.42 + n * 1.45, 0.39 + n * 0.92, 0.34 + n * 0.28);
    screen.color.setScalar(0.86 + 0.57 * n);
    halo.opacity = n * 0.8;
  };
}
