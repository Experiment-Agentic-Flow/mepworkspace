import { InstancedBufferAttribute, InstancedBufferGeometry, InterleavedBufferAttribute, Matrix4, Vector2, Vector3 } from "three";
import { TypedRanges } from "../Rendering/DisplayGroup.js";
import { GeometryGroup } from "three/src/core/BufferGeometry.js";
export declare class MeshLineGeometry extends InstancedBufferGeometry {
    isMeshLineGeometry: boolean;
    constructor();
    private init;
    get instanceStartAttribute(): InterleavedBufferAttribute;
    get instanceEndAttribute(): InterleavedBufferAttribute;
    get instanceDistanceStartAttribute(): InterleavedBufferAttribute;
    get instanceDistanceEndAttribute(): InterleavedBufferAttribute;
    get instanceColorStartAttribute(): InterleavedBufferAttribute;
    get instanceColorEndAttribute(): InterleavedBufferAttribute;
    get visibilityMaskAttribute(): InstancedBufferAttribute;
    /**
     * Requires pairs of vertices to render individual segments (duplicated vertices for non-breaking line)
     */
    setPositions(positions: Float32Array, onUpload?: () => void): void;
    setColors(colors: Uint8Array, onUpload?: () => void): void;
    /**
     * Converts line vertex vectors to vertex pairs for segment rendering
     */
    setLinePoints(points: Vector3[] | Vector2[]): void;
    /**
     * Converts line vertex positions to vertex pairs for segment rendering
     */
    setLinePositions(array: ArrayLike<number>): void;
    /**
     * Sets individual visibility of line segments
     * @param visibility A TypedRanges object for individual visibility, true for all visible or false for all invisible
     */
    setVisibilityMask(visibility: boolean | TypedRanges): void;
    /**
     * Adds individual visibility of line segments (OR), without affecting the visibility of other segments
     * @param ranges A TypedRanges object
     */
    addVisibilityMask(ranges: TypedRanges): void;
    get hasVisibilityMask(): boolean;
    addGroup(start: number, count: number, materialIndex: number): void;
    getNonInstancedGroups(): GeometryGroup[];
    applyMatrix4(matrix: Matrix4): this;
    computeBoundingBox(): void;
    computeBoundingSphere(): void;
    computeLineDistances(): void;
    setFromPoints(points: Vector3[] | Vector2[]): this;
    computeVertexNormals(): void;
    computeTangents(): void;
    toNonIndexed(): this;
    normalizeNormals(): void;
}
