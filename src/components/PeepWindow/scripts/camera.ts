import * as T from "three";
export function updateCamera(cam: T.PerspectiveCamera, x: number, y: number) {
  // Eye moves behind a fixed rectangular opening at z=5.2.
  const ex = -x * 3.48,
    ey = 3.884 - y * 1.48,
    cy = 3.27,
    near = 0.1,
    sz = near / 5;
  cam.position.set(ex, ey, 10.2);
  cam.projectionMatrix.makePerspective(
    (-1.6 - ex) * sz,
    (1.6 - ex) * sz,
    (cy + 2.061 - ey) * sz,
    (cy - 2.061 - ey) * sz,
    near,
    42,
  );
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
