import { Vector3 } from "three/src/math/Vector3";
/*
 * These are separately exported to create smaller threadworker bundle
 */
export { Triangle } from "three/src/math/Triangle";
export { _Math } from "three/src/math/Math";
export { Spherical } from "three/src/math/Spherical";
export { Cylindrical } from "three/src/math/Cylindrical";
export { Plane } from "three/src/math/Plane";
export { Frustum } from "three/src/math/Frustum";
export { Sphere } from "three/src/math/Sphere";
export { Ray } from "three/src/math/Ray";
export { Matrix4 } from "three/src/math/Matrix4";
export { Matrix3 } from "three/src/math/Matrix3";
export { Box3 } from "three/src/math/Box3";
export { Box2 } from "three/src/math/Box2";
export { Line3 } from "three/src/math/Line3";
export { Euler } from "three/src/math/Euler";
export { Vector4 } from "three/src/math/Vector4";
export { Vector3 } from "three/src/math/Vector3";
export { Vector2 } from "three/src/math/Vector2";
export { Quaternion } from "three/src/math/Quaternion";
export { Color } from "three/src/math/Color";
export { Face3 } from "three/src/core/Face3";
// Copy of Vector3Const with different Vector3 dependency
export class Vector3Const {
}
Vector3Const.zero = Object.freeze(new Vector3(0, 0, 0));
Vector3Const.one = Object.freeze(new Vector3(1, 1, 1));
Vector3Const.up = Object.freeze(new Vector3(0, 0, 1));
Vector3Const.down = Object.freeze(new Vector3(0, 0, -1));
Vector3Const.forward = Object.freeze(new Vector3(0, 1, 0));
Vector3Const.back = Object.freeze(new Vector3(0, -1, 0));
Vector3Const.right = Object.freeze(new Vector3(1, 0, 0));
Vector3Const.left = Object.freeze(new Vector3(-1, 0, 0));
//# sourceMappingURL=ThreeMath.js.map