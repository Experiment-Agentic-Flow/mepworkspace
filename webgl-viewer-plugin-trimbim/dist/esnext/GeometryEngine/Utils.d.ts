import { Box3, Matrix4, Plane, Vector3, TypedArray, Frustum } from "./ThreeMath";
export declare class Utils {
    static transformFrustum(frustum: Frustum, matrix: Matrix4, out?: Frustum): Frustum;
    private static planesIntersectBoxInternal;
    static planesIntersectBox(planes: Plane[], box: Box3): boolean;
    static planesContainBox(planes: Plane[], box: Box3): boolean;
    static insideNonIntersectingPlanes(point: Vector3, clipPlanes: Plane[]): boolean;
}
export declare function affineTransformVector3(matrix: Matrix4, array: TypedArray, offset: number, length: number): void;
export declare function applyRotationAndScaleToVector3(matrix: Matrix4, array: TypedArray, offset: number, length: number): void;
