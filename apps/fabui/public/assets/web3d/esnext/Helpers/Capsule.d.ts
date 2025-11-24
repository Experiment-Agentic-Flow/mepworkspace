import { Box3, Matrix4, Triangle, Vector3 } from "three";
/**
 * A mathematical object representing a capsule, for collision physics.
 * The implementation is adapted from code in Three.js/examples/jsm/Capsule.js and Octree.js
 */
export declare class Capsule {
    start: Vector3;
    end: Vector3;
    radius: number;
    constructor(start?: Vector3, end?: Vector3, radius?: number);
    clone(): Capsule;
    set(start: Vector3, end: Vector3, radius: number): this;
    copy(capsule: Capsule): this;
    getCenter(target: Vector3): Vector3;
    translate(v: Vector3): this;
    /**
     * Transform the capsule start and end vectors.
     * That the capsule radius is not affected, as it would be ambiguous.
     * @param m The transformation matrix
     */
    applyMatrix4(m: Matrix4): this;
    private checkAABBAxis;
    intersectsBox(box: Box3): boolean;
    /**
     * Adapted from Three.js/examples/jsm/math/Octree.js implementation
     */
    intersectsTriangle(triangle: Triangle, result: {
        point: Vector3;
        normal: Vector3;
        depth: number;
    }): boolean;
}
