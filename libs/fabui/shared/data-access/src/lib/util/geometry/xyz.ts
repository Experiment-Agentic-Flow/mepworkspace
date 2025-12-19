/**
 * 3D Vector (XYZ) Operations
 * Adapted from Connect2Fab geometry library
 *
 * Core vector operations for assembly geometry calculations.
 */

import { BaseMath } from './base-math';

/**
 * 3D point or vector
 */
export interface XYZ {
  x: number;
  y: number;
  z: number;
}

/**
 * 3D bounding box
 */
export interface Bound3d {
  min: XYZ;
  max: XYZ;
}

/**
 * 3D line segment
 */
export interface Line3d {
  startPoint: XYZ;
  endPoint: XYZ;
}

/**
 * 3D plane definition
 */
export interface Plane {
  a: number;
  b: number;
  c: number;
  d: number;
  pointOnPlane: XYZ;
  normal: XYZ;
  uVector?: XYZ;
  vVector?: XYZ;
}

/**
 * 4x4 transformation matrix
 */
export interface Matrix3d {
  data: number[];
  translationVector: XYZ;
}

/**
 * 3D coordinate system
 */
export interface CoordinateSystem3d {
  origin: XYZ;
  xDir: XYZ;
  yDir: XYZ;
  zDir: XYZ;
}

/**
 * Oriented bounding box
 */
export interface OrientedBoundingBox {
  centerPoint: XYZ;
  xDir: XYZ;
  yDir: XYZ;
  zDir: XYZ;
  extents: XYZ; // half-widths in each direction
}

/**
 * XYZ Vector Algebra Operations
 */
export class AlgXYZ {
  private static readonly pow2 = 2;
  private constructor() {}

  // ============================================
  // BASIS VECTORS
  // ============================================

  static get BasisX(): XYZ {
    return { x: 1, y: 0, z: 0 };
  }

  static get BasisY(): XYZ {
    return { x: 0, y: 1, z: 0 };
  }

  static get BasisZ(): XYZ {
    return { x: 0, y: 0, z: 1 };
  }

  static get Zero(): XYZ {
    return { x: 0, y: 0, z: 0 };
  }

  // ============================================
  // BASIC OPERATIONS
  // ============================================

  /**
   * Get the length/magnitude of a vector
   */
  static getLength(vector: XYZ): number {
    return Math.sqrt(
      Math.pow(vector.x, this.pow2) +
        Math.pow(vector.y, this.pow2) +
        Math.pow(vector.z, this.pow2)
    );
  }

  /**
   * Normalize a vector to unit length
   */
  static normalize(vector: XYZ): XYZ | undefined {
    const len = AlgXYZ.getLength(vector);
    if (BaseMath.isNotZero(len)) {
      return { x: vector.x / len, y: vector.y / len, z: vector.z / len };
    }
    return undefined;
  }

  /**
   * Negate a vector (reverse direction)
   */
  static negate(vector: XYZ): XYZ {
    return { x: -vector.x, y: -vector.y, z: -vector.z };
  }

  /**
   * Multiply vector by scalar
   */
  static mult(vector: XYZ, scalar: number): XYZ {
    return { x: vector.x * scalar, y: vector.y * scalar, z: vector.z * scalar };
  }

  /**
   * Add two vectors
   */
  static add(point: XYZ, vector: XYZ): XYZ {
    return {
      x: point.x + vector.x,
      y: point.y + vector.y,
      z: point.z + vector.z,
    };
  }

  /**
   * Subtract two vectors (a - b)
   */
  static subtract(a: XYZ, b: XYZ): XYZ {
    return {
      x: a.x - b.x,
      y: a.y - b.y,
      z: a.z - b.z,
    };
  }

  /**
   * Scale a point by a factor
   */
  static scale(point: XYZ, factor: number): XYZ {
    return {
      x: point.x * factor,
      y: point.y * factor,
      z: point.z * factor,
    };
  }

  // ============================================
  // VECTOR PRODUCTS
  // ============================================

  /**
   * Cross product of two vectors
   */
  static crossProduct(vector1: XYZ, vector2: XYZ): XYZ {
    return {
      x: vector1.y * vector2.z - vector1.z * vector2.y,
      y: vector1.z * vector2.x - vector1.x * vector2.z,
      z: vector1.x * vector2.y - vector1.y * vector2.x,
    };
  }

  /**
   * Dot product of two vectors
   */
  static dotProduct(vector1: XYZ, vector2: XYZ): number {
    return vector1.x * vector2.x + vector1.y * vector2.y + vector1.z * vector2.z;
  }

  // ============================================
  // COMPARISONS
  // ============================================

  /**
   * Check if vector is zero (within precision)
   */
  static isZero(vector: XYZ, digits?: number): boolean {
    const length = AlgXYZ.getLength(vector);
    return digits ? BaseMath.isZero(length, digits) : BaseMath.isZero(length);
  }

  /**
   * Check if two points are equal (within precision)
   */
  static isEquals(point1: XYZ, point2: XYZ): boolean {
    return (
      BaseMath.isEquals(point1.x, point2.x) &&
      BaseMath.isEquals(point1.y, point2.y) &&
      BaseMath.isEquals(point1.z, point2.z)
    );
  }

  /**
   * Check if two vectors are parallel
   */
  static isParallel(vec1: XYZ, vec2: XYZ): boolean {
    const v1 = AlgXYZ.normalize(vec1);
    const v2 = AlgXYZ.normalize(vec2);
    if (v1 === undefined || v2 === undefined) {
      return false;
    }
    const v3 = AlgXYZ.negate(v2);
    return AlgXYZ.isEquals(v1, v2) || AlgXYZ.isEquals(v1, v3);
  }

  /**
   * Check if two vectors are perpendicular
   */
  static isPerpendicular(vec1: XYZ, vec2: XYZ): boolean {
    const v1 = AlgXYZ.normalize(vec1);
    const v2 = AlgXYZ.normalize(vec2);
    if (!v1 || !v2) return false;
    return BaseMath.isEquals(AlgXYZ.getAngle(v1, v2) ?? 0, Math.PI / 2);
  }

  /**
   * Check if two vectors point in the same direction
   */
  static isCodirectional(vec1: XYZ, vec2: XYZ): boolean {
    const v1 = AlgXYZ.normalize(vec1);
    const v2 = AlgXYZ.normalize(vec2);
    if (v1 === undefined || v2 === undefined) {
      return false;
    }
    return AlgXYZ.isEquals(v1, v2);
  }

  /**
   * Check if parallel within an angle tolerance
   */
  static isParallelWithAngleLimit(
    vector1: XYZ,
    vector2: XYZ,
    angleLimit = 0.0349066 // ~2 degrees
  ): boolean {
    if (AlgXYZ.isParallel(vector1, vector2)) {
      return true;
    }
    return (
      AlgXYZ.isCodirectWithAngleLimit(vector1, vector2, angleLimit) ||
      AlgXYZ.isCodirectWithAngleLimit(vector1, AlgXYZ.negate(vector2), angleLimit)
    );
  }

  /**
   * Check if perpendicular within an angle tolerance
   */
  static isPerpendicularWithAngleLimit(
    vector1: XYZ,
    vector2: XYZ,
    angleLimit = 0.0872665 // ~5 degrees
  ): boolean {
    const angle = AlgXYZ.getAngle(vector1, vector2);
    if (angle === undefined) {
      return false;
    }
    return Math.abs(angle - Math.PI / 2) < angleLimit;
  }

  /**
   * Check if co-directional within an angle tolerance
   */
  static isCodirectWithAngleLimit(
    vector1: XYZ,
    vector2: XYZ,
    angleLimit = 0.0349066 // ~2 degrees
  ): boolean {
    const angle = AlgXYZ.getAngle(vector1, vector2);
    if (angle === undefined) {
      return false;
    }
    return BaseMath.isLess(angle, angleLimit, 7);
  }

  // ============================================
  // ANGLES & DISTANCES
  // ============================================

  /**
   * Get angle between two vectors (in radians)
   */
  static getAngle(vector1: XYZ, vector2: XYZ): number | undefined {
    if (this.isCodirectional(vector1, vector2)) {
      return 0;
    }
    if (this.isParallel(vector1, vector2)) {
      return Math.PI;
    }
    const cos = AlgXYZ.getCos(vector1, vector2);
    return cos !== undefined ? Math.acos(cos) : undefined;
  }

  /**
   * Get cosine of angle between two vectors
   */
  static getCos(vector1: XYZ, vector2: XYZ): number | undefined {
    if (AlgXYZ.isZero(vector1) || AlgXYZ.isZero(vector2)) {
      return undefined;
    }
    if (AlgXYZ.isParallel(vector1, vector2)) {
      return undefined;
    }
    const v1 = AlgXYZ.normalize(vector1);
    const v2 = AlgXYZ.normalize(vector2);
    if (!v1 || !v2) return undefined;
    return AlgXYZ.dotProduct(v1, v2);
  }

  /**
   * Get distance between two points
   */
  static distanceTo(from: XYZ, to: XYZ): number {
    return Math.sqrt(
      Math.pow(to.x - from.x, this.pow2) +
        Math.pow(to.y - from.y, this.pow2) +
        Math.pow(to.z - from.z, this.pow2)
    );
  }

  /**
   * Get vector from start to end point
   */
  static getVector3d(start: XYZ, end: XYZ): XYZ {
    return {
      x: end.x - start.x,
      y: end.y - start.y,
      z: end.z - start.z,
    };
  }

  /**
   * Get midpoint between two points
   */
  static midPoint(point1: XYZ, point2: XYZ): XYZ {
    return {
      x: (point1.x + point2.x) / 2,
      y: (point1.y + point2.y) / 2,
      z: (point1.z + point2.z) / 2,
    };
  }

  // ============================================
  // PROJECTIONS & INTERSECTIONS
  // ============================================

  /**
   * Get distance from point to plane
   */
  static distanceToPlane(plane: Plane, point: XYZ): number | undefined {
    const pointOnPlane = AlgXYZ.orthoProject(plane, point);
    if (!pointOnPlane) {
      return undefined;
    }
    return AlgXYZ.distanceTo(point, pointOnPlane);
  }

  /**
   * Orthogonal projection of point onto plane
   */
  static orthoProject(plane: Plane, point: XYZ): XYZ | undefined {
    return AlgXYZ.intersectWithPlane(point, plane.normal, plane);
  }

  /**
   * Get nearest point on line to a given point
   */
  static getNearestPointOnLine(line: Line3d, fromPoint: XYZ): XYZ | undefined {
    const normal = AlgXYZ.getVector3d(line.startPoint, line.endPoint);
    if (BaseMath.isZero(AlgXYZ.getLength(normal))) {
      return undefined;
    }
    const plane = AlgPlane.getPlane({ origin: fromPoint, normal });
    if (!plane) return undefined;
    return AlgXYZ.intersectWithPlane(line.startPoint, plane.normal, plane);
  }

  /**
   * Intersect ray with plane
   */
  static intersectWithPlane(
    pointFrom: XYZ,
    direction: XYZ,
    plane: Plane
  ): XYZ | undefined {
    try {
      const t =
        (-plane.d -
          plane.a * pointFrom.x -
          plane.b * pointFrom.y -
          plane.c * pointFrom.z) /
        (plane.a * direction.x + plane.b * direction.y + plane.c * direction.z);
      if (isFinite(t)) {
        return AlgXYZ.add(pointFrom, AlgXYZ.mult(direction, t));
      }
      throw new Error('undefined');
    } catch {
      return undefined;
    }
  }

  // ============================================
  // BOUNDING BOX
  // ============================================

  /**
   * Check if point is within bounding box
   */
  static isWithinBoundingBox(box: Bound3d, point: XYZ): boolean {
    return (
      box.min.x <= point.x &&
      box.max.x >= point.x &&
      box.min.y <= point.y &&
      box.max.y >= point.y &&
      box.min.z <= point.z &&
      box.max.z >= point.z
    );
  }

  // ============================================
  // ROUNDING & CONVERSION
  // ============================================

  /**
   * Round XYZ coordinates to specified digits
   */
  static roundXYZ(point: XYZ, digits: number): XYZ {
    return {
      x: BaseMath.round(point.x, digits),
      y: BaseMath.round(point.y, digits),
      z: BaseMath.round(point.z, digits),
    };
  }

  /**
   * Parse XYZ from string (e.g., "(1.5, 2.3, 4.0)")
   */
  static getXYZFromString(val: string): XYZ | undefined {
    const allowedChars = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '.'];
    const numberCount = 3;
    const splitted = this.splitString(val, allowedChars, numberCount);
    if (!splitted || splitted.length !== numberCount) {
      return undefined;
    }
    const buf: number[] = [];
    for (const str of splitted) {
      const n = Number.parseFloat(str);
      if (Number.isNaN(n)) {
        return undefined;
      }
      buf.push(n);
    }
    return { x: buf[0], y: buf[1], z: buf[2] };
  }

  private static splitString(
    val: string,
    allowedChars: string[],
    max: number
  ): string[] | undefined {
    if (!val) {
      return undefined;
    }
    const result: string[] = [];
    let current = '';
    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      const isAllowedChar = allowedChars.indexOf(char) !== -1;
      if (isAllowedChar) {
        current = current + char;
      }
      if (current.length > 0 && (!isAllowedChar || i === val.length - 1)) {
        if (result.length === max) {
          return undefined;
        }
        result.push(current);
        current = '';
      }
    }
    return result;
  }

  // ============================================
  // ROTATIONS
  // ============================================

  /**
   * Rotate point around Z axis
   */
  static rotateZaxisPoint(center: XYZ, a: XYZ, angle: number): XYZ {
    const p: XYZ = {
      x: a.x - center.x,
      y: a.y - center.y,
      z: a.z - center.z,
    };
    const rotatedPoint: XYZ = {
      x: p.x * Math.cos(angle) + p.y * Math.sin(angle),
      y: p.y * Math.cos(angle) - p.x * Math.sin(angle),
      z: p.z,
    };
    return {
      x: rotatedPoint.x + center.x,
      y: rotatedPoint.y + center.y,
      z: rotatedPoint.z + center.z,
    };
  }

  /**
   * Rotate point around X axis
   */
  static rotateXaxisPoint(center: XYZ, a: XYZ, angle: number): XYZ {
    const p: XYZ = {
      x: a.x - center.x,
      y: a.y - center.y,
      z: a.z - center.z,
    };
    const rotatedPoint: XYZ = {
      x: p.x,
      y: p.y * Math.cos(angle) + p.z * Math.sin(angle),
      z: p.z * Math.cos(angle) - p.y * Math.sin(angle),
    };
    return {
      x: rotatedPoint.x + center.x,
      y: rotatedPoint.y + center.y,
      z: rotatedPoint.z + center.z,
    };
  }

  /**
   * Rotate point around Y axis
   */
  static rotateYaxisPoint(center: XYZ, a: XYZ, angle: number): XYZ {
    const p: XYZ = {
      x: a.x - center.x,
      y: a.y - center.y,
      z: a.z - center.z,
    };
    const rotatedPoint: XYZ = {
      x: p.x * Math.cos(angle) - p.z * Math.sin(angle),
      y: p.y,
      z: p.x * Math.sin(angle) + p.z * Math.cos(angle),
    };
    return {
      x: rotatedPoint.x + center.x,
      y: rotatedPoint.y + center.y,
      z: rotatedPoint.z + center.z,
    };
  }

  /**
   * Transform point by matrix
   */
  static transformBy(point: XYZ, matrix: Matrix3d): XYZ | undefined {
    if (matrix && point) {
      const x =
        point.x * AlgMatrix3d.getElement(matrix, 0, 0)! +
        point.y * AlgMatrix3d.getElement(matrix, 0, 1)! +
        point.z * AlgMatrix3d.getElement(matrix, 0, 2)! +
        AlgMatrix3d.getElement(matrix, 0, 3)!;
      const y =
        point.x * AlgMatrix3d.getElement(matrix, 1, 0)! +
        point.y * AlgMatrix3d.getElement(matrix, 1, 1)! +
        point.z * AlgMatrix3d.getElement(matrix, 1, 2)! +
        AlgMatrix3d.getElement(matrix, 1, 3)!;
      const z =
        point.x * AlgMatrix3d.getElement(matrix, 2, 0)! +
        point.y * AlgMatrix3d.getElement(matrix, 2, 1)! +
        point.z * AlgMatrix3d.getElement(matrix, 2, 2)! +
        AlgMatrix3d.getElement(matrix, 2, 3)!;
      const d =
        point.x * AlgMatrix3d.getElement(matrix, 3, 0)! +
        point.y * AlgMatrix3d.getElement(matrix, 3, 1)! +
        point.z * AlgMatrix3d.getElement(matrix, 3, 2)! +
        AlgMatrix3d.getElement(matrix, 3, 3)!;
      return { x: x / d, y: y / d, z: z / d };
    }
    return undefined;
  }
}

/**
 * Plane Algebra Operations
 */
export class AlgPlane {
  /**
   * Create a plane from origin and normal/vectors
   */
  static getPlane(x: {
    origin: XYZ;
    normal?: XYZ;
    uVector?: XYZ;
    vVector?: XYZ;
  }): Plane | undefined {
    let normal = x.normal;
    if (x.uVector && x.vVector) {
      normal = AlgXYZ.normalize(AlgXYZ.crossProduct(x.uVector, x.vVector));
    }
    if (normal) {
      return {
        a: normal.x,
        b: normal.y,
        c: normal.z,
        d:
          -x.origin.x * normal.x -
          x.origin.y * normal.y -
          x.origin.z * normal.z,
        pointOnPlane: x.origin,
        normal,
        uVector: x.uVector === undefined ? undefined : AlgXYZ.normalize(x.uVector),
        vVector: x.vVector === undefined ? undefined : AlgXYZ.normalize(x.vVector),
      };
    }
    return undefined;
  }
}

/**
 * Line3d Algebra Operations
 */
export class AlgLine3d {
  /**
   * Create a line from two points
   */
  static getLine3d(start: XYZ, end: XYZ): Line3d {
    return { startPoint: start, endPoint: end };
  }

  /**
   * Get the shortest line between two 3D lines
   */
  static getMinLineBetweenLines(line1: Line3d, line2: Line3d): Line3d | undefined {
    try {
      const p1 = line1.startPoint;
      const p2 = line1.endPoint;
      const p3 = line2.startPoint;
      const p4 = line2.endPoint;

      const p21 = AlgXYZ.getVector3d(p1, p2);
      if (BaseMath.isZero(AlgXYZ.getLength(p21))) {
        return undefined;
      }
      const p43 = AlgXYZ.getVector3d(p3, p4);
      if (BaseMath.isZero(AlgXYZ.getLength(p43))) {
        return undefined;
      }
      const p13: XYZ = AlgXYZ.getVector3d(p3, p1);

      const d1343 = p13.x * p43.x + p13.y * p43.y + p13.z * p43.z;
      const d4321 = p43.x * p21.x + p43.y * p21.y + p43.z * p21.z;
      const d4343 = p43.x * p43.x + p43.y * p43.y + p43.z * p43.z;
      const d2121 = p21.x * p21.x + p21.y * p21.y + p21.z * p21.z;
      const denom = d2121 * d4343 - d4321 * d4321;
      if (BaseMath.isZero(denom)) {
        return undefined;
      }
      const d1321 = p13.x * p21.x + p13.y * p21.y + p13.z * p21.z;
      const numer = d1343 * d4321 - d1321 * d4343;

      const mua = numer / denom;
      const mub = (d1343 + d4321 * mua) / d4343;

      return {
        startPoint: {
          x: p1.x + mua * p21.x,
          y: p1.y + mua * p21.y,
          z: p1.z + mua * p21.z,
        },
        endPoint: {
          x: p3.x + mub * p43.x,
          y: p3.y + mub * p43.y,
          z: p3.z + mub * p43.z,
        },
      };
    } catch {
      return undefined;
    }
  }

  /**
   * Get intersection point of two lines
   */
  static lineToLineIntersection(line1: Line3d, line2: Line3d): XYZ | undefined {
    const line = this.getMinLineBetweenLines(line1, line2);
    if (line) {
      if (AlgXYZ.isEquals(line.startPoint, line.endPoint)) {
        return line.startPoint;
      }
    }
    return undefined;
  }

  /**
   * Check if two lines are parallel
   */
  static isParallel(line1: Line3d, line2: Line3d): boolean {
    const dir1 = AlgXYZ.getVector3d(line1.startPoint, line1.endPoint);
    const dir2 = AlgXYZ.getVector3d(line2.startPoint, line2.endPoint);
    return AlgXYZ.isParallel(dir1, dir2);
  }

  /**
   * Check if point lies on line (extended infinitely)
   */
  static isPointOnLine3d(
    pointStart: XYZ,
    pointEnd: XYZ,
    checkPoint: XYZ,
    digits = 5
  ): boolean {
    const vector1 = AlgXYZ.getVector3d(pointStart, checkPoint);
    const vector2 = AlgXYZ.getVector3d(pointStart, pointEnd);
    const cross = AlgXYZ.crossProduct(vector1, vector2);
    return (
      BaseMath.isZero(cross.x, digits) &&
      BaseMath.isZero(cross.y, digits) &&
      BaseMath.isZero(cross.z, digits)
    );
  }

  /**
   * Check if point is between two endpoints
   */
  static isPointBetweenPoints3d(
    pointStart: XYZ,
    pointEnd: XYZ,
    checkPoint: XYZ
  ): boolean {
    let min = Math.min(pointStart.x, pointEnd.x);
    let max = Math.max(pointStart.x, pointEnd.x);
    if (checkPoint.x >= min && checkPoint.x <= max) {
      min = Math.min(pointStart.y, pointEnd.y);
      max = Math.max(pointStart.y, pointEnd.y);
      if (checkPoint.y >= min && checkPoint.y <= max) {
        min = Math.min(pointStart.z, pointEnd.z);
        max = Math.max(pointStart.z, pointEnd.z);
        return checkPoint.z >= min && checkPoint.z <= max;
      }
    }
    return false;
  }
}

/**
 * 4x4 Matrix Operations
 */
export class AlgMatrix3d {
  /**
   * Create a custom transformation matrix
   */
  static getCustomMatrix(
    basisX: XYZ,
    basisY: XYZ,
    basisZ: XYZ,
    centerECS: XYZ
  ): Matrix3d {
    const mData: number[] = [];
    mData.push(basisX.x, basisY.x, basisZ.x, centerECS.x);
    mData.push(basisX.y, basisY.y, basisZ.y, centerECS.y);
    mData.push(basisX.z, basisY.z, basisZ.z, centerECS.z);
    mData.push(0, 0, 0, 1);
    return AlgMatrix3d.getMatrix3d(mData)!;
  }

  /**
   * Get 4x4 identity matrix
   */
  static getIdentity3d(): Matrix3d {
    return AlgMatrix3d.getMatrix3d([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])!;
  }

  /**
   * Get element at row, column
   */
  static getElement(matrix: Matrix3d, row: number, column: number): number | undefined {
    if (row > 3 || row < 0 || column > 3 || column < 0) {
      return undefined;
    }
    if (matrix) {
      return matrix.data[column + row * 4];
    }
    return undefined;
  }

  /**
   * Get inverse of matrix
   */
  static inverse(matrix: Matrix3d): Matrix3d | undefined {
    if (BaseMath.isZero(AlgMatrix3d.getDeterminant(matrix))) {
      return undefined;
    }
    return AlgMatrix3d.gaussianElimination(matrix);
  }

  /**
   * Get determinant of matrix
   */
  static getDeterminant(matrix: Matrix3d): number {
    let result = 0;
    for (let k = 0; k < 4; k++) {
      const a: number[][] = [[], [], []];
      for (let i = 1; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          if (j !== k) {
            let m = j;
            if (j > k) {
              m--;
            }
            a[i - 1][m] = AlgMatrix3d.getElement(matrix, i, j)!;
          }
        }
      }
      result +=
        AlgMatrix3d.getElement(matrix, 0, k)! *
        Math.pow(-1, k) *
        (a[0][0] * a[1][1] * a[2][2] +
          a[0][1] * a[1][2] * a[2][0] +
          a[0][2] * a[1][0] * a[2][1] -
          a[0][2] * a[1][1] * a[2][0] -
          a[0][1] * a[1][0] * a[2][2] -
          a[0][0] * a[1][2] * a[2][1]);
    }
    return result;
  }

  private static gaussianElimination(matrix: Matrix3d): Matrix3d | undefined {
    const e: Matrix3d = AlgMatrix3d.getIdentity3d();
    const n = 4;
    const a: number[][] = [[], [], [], []];
    const b: number[][] = [[], [], [], []];

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        a[i][j] = AlgMatrix3d.getElement(matrix, i, j)!;
        b[i][j] = AlgMatrix3d.getElement(e, i, j)!;
      }
    }

    // Forward elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(a[k][i]) > Math.abs(a[maxRow][i])) {
          maxRow = k;
        }
      }
      // Swap rows
      [a[i], a[maxRow]] = [a[maxRow], a[i]];
      [b[i], b[maxRow]] = [b[maxRow], b[i]];

      if (BaseMath.isZero(a[i][i])) {
        return undefined;
      }

      // Scale row
      const scale = a[i][i];
      for (let j = 0; j < n; j++) {
        a[i][j] /= scale;
        b[i][j] /= scale;
      }

      // Eliminate column
      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = a[k][i];
          for (let j = 0; j < n; j++) {
            a[k][j] -= factor * a[i][j];
            b[k][j] -= factor * b[i][j];
          }
        }
      }
    }

    const result: number[] = [];
    for (let c = 0; c < 4; c++) {
      result.push(...b[c]);
    }
    return AlgMatrix3d.getMatrix3d(result);
  }

  private static getMatrix3d(mData: number[]): Matrix3d | undefined {
    if (mData && mData.length === 16) {
      return {
        data: mData,
        translationVector: {
          x: mData[3],
          y: mData[7],
          z: mData[11],
        },
      };
    }
    return undefined;
  }

  /**
   * Get transformation matrix from plane
   */
  static getTransformMatrix(plane: Plane): Matrix3d {
    return AlgMatrix3d.getCustomMatrix(
      plane.uVector!,
      plane.vVector!,
      plane.normal,
      plane.pointOnPlane
    );
  }
}

/**
 * Calculate bounding box from array of points
 */
export function getBound3d(points: XYZ[]): Bound3d {
  let minX = Number.MAX_VALUE;
  let minY = Number.MAX_VALUE;
  let minZ = Number.MAX_VALUE;

  let maxX = -Number.MAX_VALUE;
  let maxY = -Number.MAX_VALUE;
  let maxZ = -Number.MAX_VALUE;

  for (const loc of points) {
    if (minX > loc.x) minX = loc.x;
    if (minY > loc.y) minY = loc.y;
    if (minZ > loc.z) minZ = loc.z;
    if (maxX < loc.x) maxX = loc.x;
    if (maxY < loc.y) maxY = loc.y;
    if (maxZ < loc.z) maxZ = loc.z;
  }

  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

/**
 * Get center of bounding box
 */
export function getBoundCenter(bound: Bound3d): XYZ {
  return {
    x: (bound.min.x + bound.max.x) / 2,
    y: (bound.min.y + bound.max.y) / 2,
    z: (bound.min.z + bound.max.z) / 2,
  };
}

/**
 * Get dimensions of bounding box
 */
export function getBoundDimensions(bound: Bound3d): XYZ {
  return {
    x: bound.max.x - bound.min.x,
    y: bound.max.y - bound.min.y,
    z: bound.max.z - bound.min.z,
  };
}

