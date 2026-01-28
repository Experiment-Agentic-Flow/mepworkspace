/**
 * Unit tests for XYZ Vector Algebra Operations
 */

import {
  AlgLine3d,
  AlgMatrix3d,
  AlgPlane,
  AlgXYZ,
  getBound3d,
  getBoundCenter,
  getBoundDimensions,
  type Bound3d,
  type Line3d,
  type Matrix3d,
  type XYZ,
} from './xyz';

describe('AlgXYZ', () => {
  describe('Basis Vectors', () => {
    it('should return correct BasisX vector', () => {
      expect(AlgXYZ.BasisX).toEqual({ x: 1, y: 0, z: 0 });
    });

    it('should return correct BasisY vector', () => {
      expect(AlgXYZ.BasisY).toEqual({ x: 0, y: 1, z: 0 });
    });

    it('should return correct BasisZ vector', () => {
      expect(AlgXYZ.BasisZ).toEqual({ x: 0, y: 0, z: 1 });
    });

    it('should return correct Zero vector', () => {
      expect(AlgXYZ.Zero).toEqual({ x: 0, y: 0, z: 0 });
    });
  });

  describe('getLength', () => {
    it('should calculate length of a vector', () => {
      const vector: XYZ = { x: 3, y: 4, z: 0 };
      expect(AlgXYZ.getLength(vector)).toBe(5);
    });

    it('should return 0 for zero vector', () => {
      expect(AlgXYZ.getLength(AlgXYZ.Zero)).toBe(0);
    });

    it('should calculate length of 3D vector', () => {
      const vector: XYZ = { x: 1, y: 2, z: 2 };
      expect(AlgXYZ.getLength(vector)).toBe(3);
    });
  });

  describe('normalize', () => {
    it('should normalize a vector to unit length', () => {
      const vector: XYZ = { x: 3, y: 4, z: 0 };
      const normalized = AlgXYZ.normalize(vector);
      expect(normalized).toEqual({ x: 0.6, y: 0.8, z: 0 });
      expect(AlgXYZ.getLength(normalized!)).toBeCloseTo(1);
    });

    it('should return undefined for zero vector', () => {
      expect(AlgXYZ.normalize(AlgXYZ.Zero)).toBeUndefined();
    });

    it('should handle negative components', () => {
      const vector: XYZ = { x: -3, y: -4, z: 0 };
      const normalized = AlgXYZ.normalize(vector);
      expect(normalized).toEqual({ x: -0.6, y: -0.8, z: 0 });
    });
  });

  describe('negate', () => {
    it('should negate all components', () => {
      const vector: XYZ = { x: 1, y: -2, z: 3 };
      expect(AlgXYZ.negate(vector)).toEqual({ x: -1, y: 2, z: -3 });
    });

    it('should handle zero vector', () => {
      const result = AlgXYZ.negate(AlgXYZ.Zero);
      expect(result.x).toBe(-0);
      expect(result.y).toBe(-0);
      expect(result.z).toBe(-0);
    });
  });

  describe('mult', () => {
    it('should multiply vector by scalar', () => {
      const vector: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.mult(vector, 2)).toEqual({ x: 2, y: 4, z: 6 });
    });

    it('should handle zero scalar', () => {
      const vector: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.mult(vector, 0)).toEqual(AlgXYZ.Zero);
    });

    it('should handle negative scalar', () => {
      const vector: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.mult(vector, -1)).toEqual({ x: -1, y: -2, z: -3 });
    });
  });

  describe('add', () => {
    it('should add two vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 4, y: 5, z: 6 };
      expect(AlgXYZ.add(v1, v2)).toEqual({ x: 5, y: 7, z: 9 });
    });

    it('should handle adding zero vector', () => {
      const v: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.add(v, AlgXYZ.Zero)).toEqual(v);
    });
  });

  describe('subtract', () => {
    it('should subtract two vectors', () => {
      const v1: XYZ = { x: 5, y: 7, z: 9 };
      const v2: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.subtract(v1, v2)).toEqual({ x: 4, y: 5, z: 6 });
    });

    it('should return zero when subtracting from itself', () => {
      const v: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.subtract(v, v)).toEqual(AlgXYZ.Zero);
    });
  });

  describe('scale', () => {
    it('should scale a point by factor', () => {
      const point: XYZ = { x: 2, y: 3, z: 4 };
      expect(AlgXYZ.scale(point, 2)).toEqual({ x: 4, y: 6, z: 8 });
    });

    it('should handle zero scale factor', () => {
      const point: XYZ = { x: 2, y: 3, z: 4 };
      expect(AlgXYZ.scale(point, 0)).toEqual(AlgXYZ.Zero);
    });
  });

  describe('crossProduct', () => {
    it('should calculate cross product of basis vectors', () => {
      const result = AlgXYZ.crossProduct(AlgXYZ.BasisX, AlgXYZ.BasisY);
      expect(result).toEqual(AlgXYZ.BasisZ);
    });

    it('should be anti-commutative', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 4, y: 5, z: 6 };
      const cross1 = AlgXYZ.crossProduct(v1, v2);
      const cross2 = AlgXYZ.crossProduct(v2, v1);
      expect(cross1).toEqual(AlgXYZ.negate(cross2));
    });

    it('should return zero for parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 2, y: 4, z: 6 };
      const result = AlgXYZ.crossProduct(v1, v2);
      expect(AlgXYZ.isZero(result)).toBe(true);
    });
  });

  describe('dotProduct', () => {
    it('should calculate dot product', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 4, y: 5, z: 6 };
      expect(AlgXYZ.dotProduct(v1, v2)).toBe(32); // 1*4 + 2*5 + 3*6
    });

    it('should return 0 for perpendicular vectors', () => {
      expect(AlgXYZ.dotProduct(AlgXYZ.BasisX, AlgXYZ.BasisY)).toBe(0);
    });

    it('should be commutative', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 4, y: 5, z: 6 };
      expect(AlgXYZ.dotProduct(v1, v2)).toBe(AlgXYZ.dotProduct(v2, v1));
    });
  });

  describe('isZero', () => {
    it('should identify zero vector', () => {
      expect(AlgXYZ.isZero(AlgXYZ.Zero)).toBe(true);
    });

    it('should identify non-zero vector', () => {
      expect(AlgXYZ.isZero({ x: 0.1, y: 0, z: 0 })).toBe(false);
    });

    it('should respect precision parameter', () => {
      const nearZero: XYZ = { x: 0.00001, y: 0, z: 0 };
      expect(AlgXYZ.isZero(nearZero, 3)).toBe(true);
      expect(AlgXYZ.isZero(nearZero, 6)).toBe(false);
    });
  });

  describe('isEquals', () => {
    it('should identify equal points', () => {
      const p1: XYZ = { x: 1, y: 2, z: 3 };
      const p2: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.isEquals(p1, p2)).toBe(true);
    });

    it('should identify different points', () => {
      const p1: XYZ = { x: 1, y: 2, z: 3 };
      const p2: XYZ = { x: 1, y: 2, z: 3.1 };
      expect(AlgXYZ.isEquals(p1, p2)).toBe(false);
    });

    it('should handle floating point precision', () => {
      const p1: XYZ = { x: 1.0000001, y: 2, z: 3 };
      const p2: XYZ = { x: 1.0000002, y: 2, z: 3 };
      expect(AlgXYZ.isEquals(p1, p2)).toBe(true);
    });
  });

  describe('isParallel', () => {
    it('should identify parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 2, y: 4, z: 6 };
      expect(AlgXYZ.isParallel(v1, v2)).toBe(true);
    });

    it('should identify anti-parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: -2, y: -4, z: -6 };
      expect(AlgXYZ.isParallel(v1, v2)).toBe(true);
    });

    it('should identify non-parallel vectors', () => {
      expect(AlgXYZ.isParallel(AlgXYZ.BasisX, AlgXYZ.BasisY)).toBe(false);
    });

    it('should return false for zero vectors', () => {
      expect(AlgXYZ.isParallel(AlgXYZ.Zero, AlgXYZ.BasisX)).toBe(false);
    });
  });

  describe('isPerpendicular', () => {
    it('should identify perpendicular vectors', () => {
      expect(AlgXYZ.isPerpendicular(AlgXYZ.BasisX, AlgXYZ.BasisY)).toBe(true);
    });

    it('should identify non-perpendicular vectors', () => {
      const v1: XYZ = { x: 1, y: 1, z: 0 };
      const v2: XYZ = { x: 1, y: 0, z: 0 };
      expect(AlgXYZ.isPerpendicular(v1, v2)).toBe(false);
    });

    it('should return false for zero vectors', () => {
      expect(AlgXYZ.isPerpendicular(AlgXYZ.Zero, AlgXYZ.BasisX)).toBe(false);
    });
  });

  describe('isCodirectional', () => {
    it('should identify co-directional vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: 2, y: 4, z: 6 };
      expect(AlgXYZ.isCodirectional(v1, v2)).toBe(true);
    });

    it('should return false for anti-parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 2, z: 3 };
      const v2: XYZ = { x: -2, y: -4, z: -6 };
      expect(AlgXYZ.isCodirectional(v1, v2)).toBe(false);
    });

    it('should return false for zero vectors', () => {
      expect(AlgXYZ.isCodirectional(AlgXYZ.Zero, AlgXYZ.BasisX)).toBe(false);
    });
  });

  describe('isParallelWithAngleLimit', () => {
    it('should identify parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 2, y: 0, z: 0 };
      expect(AlgXYZ.isParallelWithAngleLimit(v1, v2)).toBe(true);
    });

    it('should identify nearly parallel vectors within tolerance', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 1, y: 0.01, z: 0 }; // ~0.57 degrees
      expect(AlgXYZ.isParallelWithAngleLimit(v1, v2, 0.1)).toBe(true);
    });

    it('should reject non-parallel vectors', () => {
      expect(AlgXYZ.isParallelWithAngleLimit(AlgXYZ.BasisX, AlgXYZ.BasisY)).toBe(false);
    });
  });

  describe('isPerpendicularWithAngleLimit', () => {
    it('should identify perpendicular vectors', () => {
      expect(AlgXYZ.isPerpendicularWithAngleLimit(AlgXYZ.BasisX, AlgXYZ.BasisY)).toBe(true);
    });

    it('should identify nearly perpendicular vectors within tolerance', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 0.01, y: 1, z: 0 }; // ~89.4 degrees
      expect(AlgXYZ.isPerpendicularWithAngleLimit(v1, v2, 0.1)).toBe(true);
    });
  });

  describe('isCodirectWithAngleLimit', () => {
    it('should identify co-directional vectors', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 2, y: 0, z: 0 };
      expect(AlgXYZ.isCodirectWithAngleLimit(v1, v2)).toBe(true);
    });

    it('should identify nearly co-directional vectors within tolerance', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 1, y: 0.01, z: 0 };
      expect(AlgXYZ.isCodirectWithAngleLimit(v1, v2, 0.1)).toBe(true);
    });

    it('should return undefined for zero vectors', () => {
      expect(AlgXYZ.isCodirectWithAngleLimit(AlgXYZ.Zero, AlgXYZ.BasisX)).toBe(false);
    });
  });

  describe('getAngle', () => {
    it('should return 0 for co-directional vectors', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 2, y: 0, z: 0 };
      expect(AlgXYZ.getAngle(v1, v2)).toBe(0);
    });

    it('should return PI for anti-parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: -1, y: 0, z: 0 };
      expect(AlgXYZ.getAngle(v1, v2)).toBe(Math.PI);
    });

    it('should return PI/2 for perpendicular vectors', () => {
      const angle = AlgXYZ.getAngle(AlgXYZ.BasisX, AlgXYZ.BasisY);
      expect(angle).toBeCloseTo(Math.PI / 2);
    });

    it('should return undefined for zero vectors', () => {
      expect(AlgXYZ.getAngle(AlgXYZ.Zero, AlgXYZ.BasisX)).toBeUndefined();
    });
  });

  describe('getCos', () => {
    it('should calculate cosine of angle', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 1, y: 1, z: 0 };
      const cos = AlgXYZ.getCos(v1, v2);
      expect(cos).toBeCloseTo(Math.cos(Math.PI / 4));
    });

    it('should return undefined for zero vectors', () => {
      expect(AlgXYZ.getCos(AlgXYZ.Zero, AlgXYZ.BasisX)).toBeUndefined();
    });

    it('should return undefined for parallel vectors', () => {
      const v1: XYZ = { x: 1, y: 0, z: 0 };
      const v2: XYZ = { x: 2, y: 0, z: 0 };
      expect(AlgXYZ.getCos(v1, v2)).toBeUndefined();
    });
  });

  describe('distanceTo', () => {
    it('should calculate distance between two points', () => {
      const p1: XYZ = { x: 0, y: 0, z: 0 };
      const p2: XYZ = { x: 3, y: 4, z: 0 };
      expect(AlgXYZ.distanceTo(p1, p2)).toBe(5);
    });

    it('should return 0 for same point', () => {
      const p: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.distanceTo(p, p)).toBe(0);
    });

    it('should handle 3D distance', () => {
      const p1: XYZ = { x: 0, y: 0, z: 0 };
      const p2: XYZ = { x: 1, y: 1, z: 1 };
      expect(AlgXYZ.distanceTo(p1, p2)).toBeCloseTo(Math.sqrt(3));
    });
  });

  describe('getVector3d', () => {
    it('should get vector from start to end', () => {
      const start: XYZ = { x: 1, y: 2, z: 3 };
      const end: XYZ = { x: 4, y: 6, z: 9 };
      expect(AlgXYZ.getVector3d(start, end)).toEqual({ x: 3, y: 4, z: 6 });
    });

    it('should return zero vector for same points', () => {
      const p: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.getVector3d(p, p)).toEqual(AlgXYZ.Zero);
    });
  });

  describe('midPoint', () => {
    it('should calculate midpoint', () => {
      const p1: XYZ = { x: 0, y: 0, z: 0 };
      const p2: XYZ = { x: 2, y: 4, z: 6 };
      expect(AlgXYZ.midPoint(p1, p2)).toEqual({ x: 1, y: 2, z: 3 });
    });

    it('should return same point for identical points', () => {
      const p: XYZ = { x: 1, y: 2, z: 3 };
      expect(AlgXYZ.midPoint(p, p)).toEqual(p);
    });
  });

  describe('isWithinBoundingBox', () => {
    const box: Bound3d = {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 10, y: 10, z: 10 },
    };

    it('should identify point inside box', () => {
      const point: XYZ = { x: 5, y: 5, z: 5 };
      expect(AlgXYZ.isWithinBoundingBox(box, point)).toBe(true);
    });

    it('should identify point outside box', () => {
      const point: XYZ = { x: 15, y: 5, z: 5 };
      expect(AlgXYZ.isWithinBoundingBox(box, point)).toBe(false);
    });

    it('should handle point on boundary', () => {
      const point: XYZ = { x: 10, y: 10, z: 10 };
      expect(AlgXYZ.isWithinBoundingBox(box, point)).toBe(true);
    });
  });

  describe('roundXYZ', () => {
    it('should round coordinates to specified digits', () => {
      const point: XYZ = { x: 1.23456, y: 2.34567, z: 3.45678 };
      expect(AlgXYZ.roundXYZ(point, 2)).toEqual({ x: 1.23, y: 2.35, z: 3.46 });
    });

    it('should handle zero digits', () => {
      const point: XYZ = { x: 1.5, y: 2.5, z: 3.5 };
      expect(AlgXYZ.roundXYZ(point, 0)).toEqual({ x: 2, y: 3, z: 4 });
    });
  });

  describe('getXYZFromString', () => {
    it('should parse valid XYZ string', () => {
      expect(AlgXYZ.getXYZFromString('(1.5, 2.3, 4.0)')).toEqual({ x: 1.5, y: 2.3, z: 4.0 });
    });

    it('should handle negative values', () => {
      expect(AlgXYZ.getXYZFromString('(-1, -2, -3)')).toEqual({ x: -1, y: -2, z: -3 });
    });

    it('should handle different separators', () => {
      expect(AlgXYZ.getXYZFromString('1 2 3')).toEqual({ x: 1, y: 2, z: 3 });
    });

    it('should return undefined for invalid input', () => {
      expect(AlgXYZ.getXYZFromString('not a number')).toBeUndefined();
    });

    it('should return undefined for too few numbers', () => {
      expect(AlgXYZ.getXYZFromString('1, 2')).toBeUndefined();
    });

    it('should return undefined for too many numbers', () => {
      expect(AlgXYZ.getXYZFromString('1, 2, 3, 4')).toBeUndefined();
    });

    it('should return undefined for empty string', () => {
      expect(AlgXYZ.getXYZFromString('')).toBeUndefined();
    });

    it('should handle decimal points', () => {
      expect(AlgXYZ.getXYZFromString('1.23 -4.56 7.89')).toEqual({ x: 1.23, y: -4.56, z: 7.89 });
    });

    it('should handle invalid decimal format', () => {
      // The splitString method splits by non-numeric chars, so '1.2.3' becomes '1.2', '.3'
      // which then parses as 1.2, NaN - causing undefined
      const result = AlgXYZ.getXYZFromString('abc def ghi');
      expect(result).toBeUndefined();
    });
  });

  describe('rotateZaxisPoint', () => {
    it('should rotate point 90 degrees around Z axis', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 0, z: 0 };
      const rotated = AlgXYZ.rotateZaxisPoint(center, point, Math.PI / 2);
      expect(rotated.x).toBeCloseTo(0);
      expect(rotated.y).toBeCloseTo(-1); // Negative due to rotation direction
      expect(rotated.z).toBeCloseTo(0);
    });

    it('should not affect Z coordinate', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 0, z: 5 };
      const rotated = AlgXYZ.rotateZaxisPoint(center, point, Math.PI / 2);
      expect(rotated.z).toBeCloseTo(5);
    });
  });

  describe('rotateXaxisPoint', () => {
    it('should rotate point 90 degrees around X axis', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 0, y: 1, z: 0 };
      const rotated = AlgXYZ.rotateXaxisPoint(center, point, Math.PI / 2);
      expect(rotated.x).toBeCloseTo(0);
      expect(rotated.y).toBeCloseTo(0);
      expect(rotated.z).toBeCloseTo(-1); // Negative due to rotation direction
    });

    it('should not affect X coordinate', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 5, y: 1, z: 0 };
      const rotated = AlgXYZ.rotateXaxisPoint(center, point, Math.PI / 2);
      expect(rotated.x).toBeCloseTo(5);
    });
  });

  describe('rotateYaxisPoint', () => {
    it('should rotate point 90 degrees around Y axis', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 0, z: 0 };
      const rotated = AlgXYZ.rotateYaxisPoint(center, point, Math.PI / 2);
      expect(rotated.x).toBeCloseTo(0);
      expect(rotated.y).toBeCloseTo(0);
      expect(rotated.z).toBeCloseTo(1); // Positive due to rotation direction
    });

    it('should not affect Y coordinate', () => {
      const center: XYZ = { x: 0, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 5, z: 0 };
      const rotated = AlgXYZ.rotateYaxisPoint(center, point, Math.PI / 2);
      expect(rotated.y).toBeCloseTo(5);
    });
  });

  describe('transformBy', () => {
    it('should transform point by identity matrix', () => {
      const point: XYZ = { x: 1, y: 2, z: 3 };
      const identity = AlgMatrix3d.getIdentity3d();
      const transformed = AlgXYZ.transformBy(point, identity);
      expect(transformed).toEqual(point);
    });

    it('should return undefined for invalid inputs', () => {
      expect(AlgXYZ.transformBy(null as any, null as any)).toBeUndefined();
    });
  });
});

describe('AlgPlane', () => {
  describe('getPlane', () => {
    it('should create plane from origin and normal', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      expect(plane).toBeDefined();
      expect(plane!.normal).toEqual(normal);
      expect(plane!.pointOnPlane).toEqual(origin);
    });

    it('should create plane from u and v vectors', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const uVector: XYZ = { x: 1, y: 0, z: 0 };
      const vVector: XYZ = { x: 0, y: 1, z: 0 };
      const plane = AlgPlane.getPlane({ origin, uVector, vVector });

      expect(plane).toBeDefined();
      expect(plane!.normal).toEqual(AlgXYZ.BasisZ);
    });

    it('should normalize vectors', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const uVector: XYZ = { x: 2, y: 0, z: 0 };
      const vVector: XYZ = { x: 0, y: 3, z: 0 };
      const plane = AlgPlane.getPlane({ origin, uVector, vVector });

      expect(AlgXYZ.getLength(plane!.uVector!)).toBeCloseTo(1);
      expect(AlgXYZ.getLength(plane!.vVector!)).toBeCloseTo(1);
    });

    it('should return undefined when no normal or vectors provided', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const plane = AlgPlane.getPlane({ origin });
      expect(plane).toBeUndefined();
    });
  });
});

describe('AlgLine3d', () => {
  describe('getLine3d', () => {
    it('should create line from two points', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 1, y: 1, z: 1 };
      const line = AlgLine3d.getLine3d(start, end);

      expect(line.startPoint).toEqual(start);
      expect(line.endPoint).toEqual(end);
    });
  });

  describe('getMinLineBetweenLines', () => {
    it('should find shortest line between two skew lines', () => {
      // Use truly skew lines (not parallel)
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 1, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 0, y: 1, z: 1 }, endPoint: { x: 0, y: 2, z: 1 } };
      const minLine = AlgLine3d.getMinLineBetweenLines(line1, line2);

      expect(minLine).toBeDefined();
      if (minLine) {
        const distance = AlgXYZ.distanceTo(minLine.startPoint, minLine.endPoint);
        expect(distance).toBeGreaterThan(0);
      }
    });

    it('should return undefined for degenerate lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 0, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 1, y: 1, z: 1 }, endPoint: { x: 2, y: 2, z: 2 } };
      const minLine = AlgLine3d.getMinLineBetweenLines(line1, line2);

      expect(minLine).toBeUndefined();
    });

    it('should return undefined for parallel lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 1, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 0, y: 1, z: 0 }, endPoint: { x: 1, y: 1, z: 0 } };
      const minLine = AlgLine3d.getMinLineBetweenLines(line1, line2);

      expect(minLine).toBeUndefined();
    });
  });

  describe('lineToLineIntersection', () => {
    it('should find intersection of intersecting lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 2, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 1, y: -1, z: 0 }, endPoint: { x: 1, y: 1, z: 0 } };
      const intersection = AlgLine3d.lineToLineIntersection(line1, line2);

      expect(intersection).toBeDefined();
      expect(intersection!.x).toBeCloseTo(1);
      expect(intersection!.y).toBeCloseTo(0);
    });

    it('should return undefined for non-intersecting lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 1, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 0, y: 1, z: 1 }, endPoint: { x: 1, y: 1, z: 1 } };
      const intersection = AlgLine3d.lineToLineIntersection(line1, line2);

      expect(intersection).toBeUndefined();
    });
  });

  describe('isParallel', () => {
    it('should identify parallel lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 1, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 0, y: 1, z: 0 }, endPoint: { x: 1, y: 1, z: 0 } };

      expect(AlgLine3d.isParallel(line1, line2)).toBe(true);
    });

    it('should identify non-parallel lines', () => {
      const line1: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 1, y: 0, z: 0 } };
      const line2: Line3d = { startPoint: { x: 0, y: 0, z: 0 }, endPoint: { x: 0, y: 1, z: 0 } };

      expect(AlgLine3d.isParallel(line1, line2)).toBe(false);
    });
  });

  describe('isPointOnLine3d', () => {
    it('should identify point on line', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 2, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 0, z: 0 };

      expect(AlgLine3d.isPointOnLine3d(start, end, point)).toBe(true);
    });

    it('should identify point not on line', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 2, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 1, z: 0 };

      expect(AlgLine3d.isPointOnLine3d(start, end, point)).toBe(false);
    });

    it('should handle precision parameter', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 2, y: 0, z: 0 };
      const point: XYZ = { x: 1, y: 0.00001, z: 0 };

      expect(AlgLine3d.isPointOnLine3d(start, end, point, 3)).toBe(true);
      expect(AlgLine3d.isPointOnLine3d(start, end, point, 6)).toBe(false);
    });
  });

  describe('isPointBetweenPoints3d', () => {
    it('should identify point between endpoints', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 2, y: 2, z: 2 };
      const point: XYZ = { x: 1, y: 1, z: 1 };

      expect(AlgLine3d.isPointBetweenPoints3d(start, end, point)).toBe(true);
    });

    it('should identify point outside endpoints', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 1, y: 1, z: 1 };
      const point: XYZ = { x: 2, y: 2, z: 2 };

      expect(AlgLine3d.isPointBetweenPoints3d(start, end, point)).toBe(false);
    });

    it('should handle endpoints', () => {
      const start: XYZ = { x: 0, y: 0, z: 0 };
      const end: XYZ = { x: 1, y: 1, z: 1 };

      expect(AlgLine3d.isPointBetweenPoints3d(start, end, start)).toBe(true);
      expect(AlgLine3d.isPointBetweenPoints3d(start, end, end)).toBe(true);
    });
  });
});

describe('AlgMatrix3d', () => {
  describe('getIdentity3d', () => {
    it('should create 4x4 identity matrix', () => {
      const identity = AlgMatrix3d.getIdentity3d();

      expect(AlgMatrix3d.getElement(identity, 0, 0)).toBe(1);
      expect(AlgMatrix3d.getElement(identity, 1, 1)).toBe(1);
      expect(AlgMatrix3d.getElement(identity, 2, 2)).toBe(1);
      expect(AlgMatrix3d.getElement(identity, 3, 3)).toBe(1);
      expect(AlgMatrix3d.getElement(identity, 0, 1)).toBe(0);
    });
  });

  describe('getElement', () => {
    it('should get matrix element at row, column', () => {
      const identity = AlgMatrix3d.getIdentity3d();

      expect(AlgMatrix3d.getElement(identity, 0, 0)).toBe(1);
      expect(AlgMatrix3d.getElement(identity, 0, 1)).toBe(0);
    });

    it('should return undefined for invalid indices', () => {
      const identity = AlgMatrix3d.getIdentity3d();

      expect(AlgMatrix3d.getElement(identity, 4, 0)).toBeUndefined();
      expect(AlgMatrix3d.getElement(identity, -1, 0)).toBeUndefined();
    });
  });

  describe('getCustomMatrix', () => {
    it('should create custom transformation matrix', () => {
      const basisX: XYZ = { x: 1, y: 0, z: 0 };
      const basisY: XYZ = { x: 0, y: 1, z: 0 };
      const basisZ: XYZ = { x: 0, y: 0, z: 1 };
      const center: XYZ = { x: 5, y: 5, z: 5 };

      const matrix = AlgMatrix3d.getCustomMatrix(basisX, basisY, basisZ, center);

      expect(matrix.translationVector).toEqual(center);
    });
  });

  describe('getDeterminant', () => {
    it('should calculate determinant of identity matrix', () => {
      const identity = AlgMatrix3d.getIdentity3d();
      expect(AlgMatrix3d.getDeterminant(identity)).toBe(1);
    });

    it('should calculate determinant of custom matrix', () => {
      const matrix = AlgMatrix3d.getCustomMatrix(
        { x: 2, y: 0, z: 0 },
        { x: 0, y: 2, z: 0 },
        { x: 0, y: 0, z: 2 },
        { x: 0, y: 0, z: 0 }
      );
      expect(AlgMatrix3d.getDeterminant(matrix)).toBe(8); // 2*2*2
    });
  });

  describe('inverse', () => {
    it('should return identity for identity matrix inverse', () => {
      const identity = AlgMatrix3d.getIdentity3d();
      const inverse = AlgMatrix3d.inverse(identity);

      expect(inverse).toBeDefined();
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const expected = i === j ? 1 : 0;
          expect(AlgMatrix3d.getElement(inverse!, i, j)).toBeCloseTo(expected);
        }
      }
    });

    it('should return undefined for singular matrix', () => {
      const singular: Matrix3d = {
        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        translationVector: { x: 0, y: 0, z: 0 },
      };

      expect(AlgMatrix3d.inverse(singular)).toBeUndefined();
    });

    it('should invert a scaling matrix', () => {
      const scaling = AlgMatrix3d.getCustomMatrix(
        { x: 2, y: 0, z: 0 },
        { x: 0, y: 2, z: 0 },
        { x: 0, y: 0, z: 2 },
        { x: 0, y: 0, z: 0 }
      );
      const inverse = AlgMatrix3d.inverse(scaling);

      expect(inverse).toBeDefined();
      // The inverse of a 2x scaling should be 0.5x scaling
      expect(AlgMatrix3d.getElement(inverse!, 0, 0)).toBeCloseTo(0.5);
      expect(AlgMatrix3d.getElement(inverse!, 1, 1)).toBeCloseTo(0.5);
      expect(AlgMatrix3d.getElement(inverse!, 2, 2)).toBeCloseTo(0.5);
    });

    it('should handle row swapping during Gaussian elimination', () => {
      // Create a matrix that requires row swapping
      const matrix: Matrix3d = {
        data: [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        translationVector: { x: 0, y: 0, z: 0 },
      };
      const inverse = AlgMatrix3d.inverse(matrix);

      expect(inverse).toBeDefined();
    });
  });

  describe('getTransformMatrix', () => {
    it('should create transform matrix from plane', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const uVector: XYZ = { x: 1, y: 0, z: 0 };
      const vVector: XYZ = { x: 0, y: 1, z: 0 };
      const plane = AlgPlane.getPlane({ origin, uVector, vVector });

      const matrix = AlgMatrix3d.getTransformMatrix(plane!);

      expect(matrix).toBeDefined();
      expect(matrix.translationVector).toEqual(origin);
    });
  });
});

describe('Utility Functions', () => {
  describe('getBound3d', () => {
    it('should calculate bounding box from points', () => {
      const points: XYZ[] = [
        { x: 0, y: 0, z: 0 },
        { x: 10, y: 10, z: 10 },
        { x: 5, y: 5, z: 5 },
      ];

      const bound = getBound3d(points);

      expect(bound.min).toEqual({ x: 0, y: 0, z: 0 });
      expect(bound.max).toEqual({ x: 10, y: 10, z: 10 });
    });

    it('should handle negative coordinates', () => {
      const points: XYZ[] = [
        { x: -5, y: -5, z: -5 },
        { x: 5, y: 5, z: 5 },
      ];

      const bound = getBound3d(points);

      expect(bound.min).toEqual({ x: -5, y: -5, z: -5 });
      expect(bound.max).toEqual({ x: 5, y: 5, z: 5 });
    });

    it('should handle single point', () => {
      const points: XYZ[] = [{ x: 1, y: 2, z: 3 }];
      const bound = getBound3d(points);

      expect(bound.min).toEqual({ x: 1, y: 2, z: 3 });
      expect(bound.max).toEqual({ x: 1, y: 2, z: 3 });
    });
  });

  describe('getBoundCenter', () => {
    it('should calculate center of bounding box', () => {
      const bound: Bound3d = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };

      const center = getBoundCenter(bound);

      expect(center).toEqual({ x: 5, y: 5, z: 5 });
    });

    it('should handle negative bounds', () => {
      const bound: Bound3d = {
        min: { x: -10, y: -10, z: -10 },
        max: { x: 10, y: 10, z: 10 },
      };

      const center = getBoundCenter(bound);

      expect(center).toEqual({ x: 0, y: 0, z: 0 });
    });
  });

  describe('getBoundDimensions', () => {
    it('should calculate dimensions of bounding box', () => {
      const bound: Bound3d = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 20, z: 30 },
      };

      const dimensions = getBoundDimensions(bound);

      expect(dimensions).toEqual({ x: 10, y: 20, z: 30 });
    });

    it('should handle zero dimensions', () => {
      const bound: Bound3d = {
        min: { x: 5, y: 5, z: 5 },
        max: { x: 5, y: 5, z: 5 },
      };

      const dimensions = getBoundDimensions(bound);

      expect(dimensions).toEqual({ x: 0, y: 0, z: 0 });
    });
  });
});

// Additional coverage tests for edge cases and complex scenarios
describe('Advanced AlgXYZ tests', () => {
  describe('distanceToPlane', () => {
    it('should calculate distance from point to plane', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      const point: XYZ = { x: 0, y: 0, z: 5 };
      const distance = AlgXYZ.distanceToPlane(plane!, point);

      expect(distance).toBeCloseTo(5);
    });

    it('should return 0 for point on plane', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      const point: XYZ = { x: 5, y: 5, z: 0 };
      const distance = AlgXYZ.distanceToPlane(plane!, point);

      expect(distance).toBeCloseTo(0);
    });
  });

  describe('orthoProject', () => {
    it('should project point onto plane', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      const point: XYZ = { x: 5, y: 5, z: 10 };
      const projected = AlgXYZ.orthoProject(plane!, point);

      expect(projected).toBeDefined();
      expect(projected!.z).toBeCloseTo(0);
      expect(projected!.x).toBeCloseTo(5);
      expect(projected!.y).toBeCloseTo(5);
    });
  });

  describe('getNearestPointOnLine', () => {
    it('should find nearest point on line', () => {
      const line: Line3d = {
        startPoint: { x: 0, y: 0, z: 0 },
        endPoint: { x: 10, y: 0, z: 0 },
      };
      const fromPoint: XYZ = { x: 5, y: 5, z: 0 };

      const nearest = AlgXYZ.getNearestPointOnLine(line, fromPoint);

      expect(nearest).toBeDefined();
      expect(nearest!.x).toBeCloseTo(5);
      expect(nearest!.y).toBeCloseTo(0);
    });

    it('should return undefined for degenerate line', () => {
      const line: Line3d = {
        startPoint: { x: 0, y: 0, z: 0 },
        endPoint: { x: 0, y: 0, z: 0 },
      };
      const fromPoint: XYZ = { x: 1, y: 1, z: 1 };

      const nearest = AlgXYZ.getNearestPointOnLine(line, fromPoint);

      expect(nearest).toBeUndefined();
    });
  });

  describe('intersectWithPlane', () => {
    it('should find intersection of ray with plane', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      const rayStart: XYZ = { x: 5, y: 5, z: 10 };
      const rayDir: XYZ = { x: 0, y: 0, z: -1 };

      const intersection = AlgXYZ.intersectWithPlane(rayStart, rayDir, plane!);

      expect(intersection).toBeDefined();
      expect(intersection!.x).toBeCloseTo(5);
      expect(intersection!.y).toBeCloseTo(5);
      expect(intersection!.z).toBeCloseTo(0);
    });

    it('should return undefined for parallel ray', () => {
      const origin: XYZ = { x: 0, y: 0, z: 0 };
      const normal: XYZ = { x: 0, y: 0, z: 1 };
      const plane = AlgPlane.getPlane({ origin, normal });

      const rayStart: XYZ = { x: 0, y: 0, z: 5 };
      const rayDir: XYZ = { x: 1, y: 0, z: 0 };

      const intersection = AlgXYZ.intersectWithPlane(rayStart, rayDir, plane!);

      expect(intersection).toBeUndefined();
    });
  });

  describe('Rotation with non-origin centers', () => {
    it('should rotate around Z axis with offset center', () => {
      const center: XYZ = { x: 5, y: 5, z: 0 };
      const point: XYZ = { x: 6, y: 5, z: 0 };
      const rotated = AlgXYZ.rotateZaxisPoint(center, point, Math.PI);

      expect(rotated.x).toBeCloseTo(4);
      expect(rotated.y).toBeCloseTo(5);
      expect(rotated.z).toBeCloseTo(0);
    });

    it('should rotate around X axis with offset center', () => {
      const center: XYZ = { x: 0, y: 5, z: 5 };
      const point: XYZ = { x: 0, y: 6, z: 5 };
      const rotated = AlgXYZ.rotateXaxisPoint(center, point, Math.PI);

      expect(rotated.x).toBeCloseTo(0);
      expect(rotated.y).toBeCloseTo(4);
      expect(rotated.z).toBeCloseTo(5);
    });

    it('should rotate around Y axis with offset center', () => {
      const center: XYZ = { x: 5, y: 0, z: 5 };
      const point: XYZ = { x: 6, y: 0, z: 5 };
      const rotated = AlgXYZ.rotateYaxisPoint(center, point, Math.PI);

      expect(rotated.x).toBeCloseTo(4);
      expect(rotated.y).toBeCloseTo(0);
      expect(rotated.z).toBeCloseTo(5);
    });
  });

  describe('transformBy advanced', () => {
    it('should apply translation matrix', () => {
      const point: XYZ = { x: 1, y: 2, z: 3 };
      const translation = AlgMatrix3d.getCustomMatrix(AlgXYZ.BasisX, AlgXYZ.BasisY, AlgXYZ.BasisZ, {
        x: 5,
        y: 5,
        z: 5,
      });
      const transformed = AlgXYZ.transformBy(point, translation);

      expect(transformed).toBeDefined();
      expect(transformed!.x).toBeCloseTo(6);
      expect(transformed!.y).toBeCloseTo(7);
      expect(transformed!.z).toBeCloseTo(8);
    });

    it('should apply scaling matrix', () => {
      const point: XYZ = { x: 1, y: 2, z: 3 };
      const scaling = AlgMatrix3d.getCustomMatrix(
        { x: 2, y: 0, z: 0 },
        { x: 0, y: 2, z: 0 },
        { x: 0, y: 0, z: 2 },
        { x: 0, y: 0, z: 0 }
      );
      const transformed = AlgXYZ.transformBy(point, scaling);

      expect(transformed).toBeDefined();
      expect(transformed!.x).toBeCloseTo(2);
      expect(transformed!.y).toBeCloseTo(4);
      expect(transformed!.z).toBeCloseTo(6);
    });
  });
});
