import { BufferAttribute, InstancedBufferGeometry, Matrix4 } from "three";
import { GeometryGroup } from "three/src/core/BufferGeometry.js";
/**
 * Instanced, camera-facing quads. Like Three.js Points, but rendered as an instanced mesh instead of point primitive,
 * to avoid hardware restrictions. The wrapping object should be a Mesh.
 */
export declare class MeshPointsGeometry extends InstancedBufferGeometry {
    isMeshPointGeometry: boolean;
    constructor();
    private init;
    get instancePositionAttribute(): BufferAttribute;
    setPositions(positions: Float32Array, onUpload?: () => void): void;
    setPointUv(pointUv: Float32Array, onUpload?: () => void): void;
    setPointSizes(pointSize: Float32Array, onUpload?: () => void): void;
    setColors(colors: Uint8Array, onUpload?: () => void): void;
    setRotations(rotations: Float32Array, onUpload?: () => void): void;
    clear(): void;
    private setInstancedAttribute;
    addGroup(start: number, count: number, materialIndex: number): void;
    getNonInstancedGroups(): GeometryGroup[];
    applyMatrix4(matrix: Matrix4): this;
    computeBoundingBox(): void;
    computeBoundingSphere(): void;
}
