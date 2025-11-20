import { Box3, Frustum, Matrix4, Plane, Vector3 } from "three";
export declare class FrustumHelper {
    static transformFrustum(frustum: Frustum, matrix: Matrix4, out?: Frustum): Frustum;
    static planesIntersectBoxInternal: (planes: Plane[], box: Box3, contain: boolean) => boolean;
    static planesIntersectBox(planes: Plane[], box: Box3): boolean;
    static planesContainBox(planes: Plane[], box: Box3): boolean;
    static insideNonIntersectingPlanes(point: Vector3, clipPlanes: Plane[]): boolean;
}
