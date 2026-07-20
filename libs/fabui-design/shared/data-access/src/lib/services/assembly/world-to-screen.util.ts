/**
 * Column-major 4×4 math matching Three.js (no `three` package dependency).
 * Used to project world points to clip space for HTML overlays.
 */

function toElements(m: { elements: Float32Array | number[] } | Float32Array | number[]): number[] {
  const e = Array.isArray(m) || m instanceof Float32Array ? m : m.elements;
  return Array.from(e);
}

/** out = a * b (column-major, Three.js layout). */
export function multiplyMatrices4(
  aIn: { elements: Float32Array | number[] },
  bIn: { elements: Float32Array | number[] }
): number[] {
  const ae = toElements(aIn);
  const be = toElements(bIn);
  const te = new Array<number>(16);

  const a11 = ae[0],
    a12 = ae[4],
    a13 = ae[8],
    a14 = ae[12];
  const a21 = ae[1],
    a22 = ae[5],
    a23 = ae[9],
    a24 = ae[13];
  const a31 = ae[2],
    a32 = ae[6],
    a33 = ae[10],
    a34 = ae[14];
  const a41 = ae[3],
    a42 = ae[7],
    a43 = ae[11],
    a44 = ae[15];

  const b11 = be[0],
    b12 = be[4],
    b13 = be[8],
    b14 = be[12];
  const b21 = be[1],
    b22 = be[5],
    b23 = be[9],
    b24 = be[13];
  const b31 = be[2],
    b32 = be[6],
    b33 = be[10],
    b34 = be[14];
  const b41 = be[3],
    b42 = be[7],
    b43 = be[11],
    b44 = be[15];

  te[0] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41;
  te[4] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42;
  te[8] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43;
  te[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44;

  te[1] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41;
  te[5] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42;
  te[9] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43;
  te[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;

  te[2] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41;
  te[6] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42;
  te[10] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43;
  te[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44;

  te[3] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41;
  te[7] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42;
  te[11] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43;
  te[15] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44;

  return te;
}

/** clip = m * (x,y,z,w); m is column-major 16-element array. */
export function applyMatrix4ToVector4(
  m: number[],
  x: number,
  y: number,
  z: number,
  w: number
): [number, number, number, number] {
  const e = m;
  const wx = e[0] * x + e[4] * y + e[8] * z + e[12] * w;
  const wy = e[1] * x + e[5] * y + e[9] * z + e[13] * w;
  const wz = e[2] * x + e[6] * y + e[10] * z + e[14] * w;
  const ww = e[3] * x + e[7] * y + e[11] * z + e[15] * w;
  return [wx, wy, wz, ww];
}

/**
 * World position → CSS pixel position inside container (top-left origin).
 * Uses projectionMatrix * matrixWorldInverse * worldPos (same as Three.js Camera.project).
 */
export function worldToScreenPixels(
  world: { x: number; y: number; z: number },
  projectionMatrix: { elements: Float32Array | number[] },
  matrixWorldInverse: { elements: Float32Array | number[] },
  containerRect: DOMRectReadOnly
): { x: number; y: number } | null {
  const viewProj = multiplyMatrices4(
    { elements: projectionMatrix.elements },
    { elements: matrixWorldInverse.elements }
  );
  const clip = applyMatrix4ToVector4(viewProj, world.x, world.y, world.z, 1);
  const cw = clip[3];
  if (Math.abs(cw) < 1e-8) {
    return null;
  }
  const ndcX = clip[0] / cw;
  const ndcY = clip[1] / cw;
  const x = ((ndcX + 1) / 2) * containerRect.width;
  const y = ((1 - ndcY) / 2) * containerRect.height;
  return { x, y };
}
