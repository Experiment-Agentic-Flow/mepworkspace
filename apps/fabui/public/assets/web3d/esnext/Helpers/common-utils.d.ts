import { Frustum, Ray, Vector3 } from "three";
import { TypedRanges } from "../Rendering/DisplayGroup.js";
/**
 * A utils file common for main thread and workers.
 * NB: Be careful what you import here, as it will be added to the web worker bundle.
 * In particular, do not use THREE.js here.
 */
export type TypedArray = Uint8Array | Uint8ClampedArray | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array;
export declare const MAX_16BIT_SIZE = 65536;
export interface Collision {
    collided: boolean;
    normal: Vector3;
    depth: number;
}
export declare function getPerspectiveViewWorldSize(fov: number, distance: number): number;
export declare function iterate<T>(array: T[] | T, loop: (o: T, i: number) => void): void;
export declare function calculate2dProjection(positions2d: Float32Array, geometryPositions: Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike>, positionLength: number, offset: number, n1: Vector3): void;
export declare function calculateNormalFromPositions(points: Float32Array | Float64Array, target: Vector3, count: number, offset?: number): void;
export declare function getProjectionDimensions(positions: Float32Array, normal: Vector3): number[];
export declare function disposeArray(): void;
export declare function disposeImage(): void;
export declare class Vector3Const {
    static zero: Readonly<Vector3>;
    static one: Readonly<Vector3>;
    static up: Readonly<Vector3>;
    static down: Readonly<Vector3>;
    static forward: Readonly<Vector3>;
    static back: Readonly<Vector3>;
    static right: Readonly<Vector3>;
    static left: Readonly<Vector3>;
    static threejsUp: Readonly<Vector3>;
    static threejsDown: Readonly<Vector3>;
    static threejsForward: Readonly<Vector3>;
    static threejsBack: Readonly<Vector3>;
    static threejsCameraForward: Readonly<Vector3>;
    static threejsCameraBack: Readonly<Vector3>;
}
/**
 * Calls a function on each range of the given TypedRanges object, if it exists. Treats count=0xffffffff as Infinity.
 * @param ranges A TypedRanges object
 * @param fn A function that is called for each range, i.e., (start, count) pair
 */
export declare function iterateTypedRanges(ranges: TypedRanges, fn: (start: number, count: number) => void): void;
/**
 * Creates a frustum that resembles a ray: The frustum is infinitely narrow but infinitely long, such that it follows
 * the ray from its origin to infinity in the same direction. In other words, all planes of the frustum except the far
 * plane intersect the ray origin, such that the near plane faces the direction of the ray and the side planes form an
 * infinitely narrow "rectangle" in the direction of the ray. The far plane is infinitely far away in the direction of
 * the ray.
 * @param frustum The output frustum
 * @param ray The input ray
 */
export declare const frustumFromRay: (frustum: Frustum, ray: Ray) => Frustum;
/**
 * A Map that maps pairs of numbers to a value of type T.
 */
export declare class PairMap<T> {
    private map;
    private createKey;
    get(a: number, b: number): T | undefined;
    set(a: number, b: number, value: T): void;
    has(a: number, b: number): boolean;
    clear(): void;
}
/**
 * Creates an adjacency list (in the context of graph theory) from a mesh defined by its index array.
 * The adjacency list maps each triangle, represented by its index in the index array, to its neighbouring triangles.
 * Two triangles are considered neighbours if they share exactly one edge.
 * The adjacency list is in the form [a0, b0, c0, a1, b1, c2, ...], where (ai, bi, ci) are the three neighbours of
 * triangle i, in order. If a triangle has no neighbour on that position, the index of that neighbour points t the
 * triangle itself.
 */
export declare const meshToAdjacencyList: (indices: Uint32Array) => Uint32Array;
/**
 * Reduces a mesh by collapsing vertices that have the same position.
 * This function modifies the given index array in place. The positions array remains unchanged.
 * The index array is updated to point to the first of any duplicated vertices in the positions array.
 * Unused vertices are not removed and vertices are not rearranged.
 * NB: Two vertices are considered the same if their positions are exactly equal, with no floating-point precision
 * tolerance.
 */
export declare const reduceMesh: (positions: Float32Array, indices: Uint32Array) => void;
export declare class FrequencyMap<T> {
    private map;
    onZero: (value: T) => void;
    increase(value: T): void;
    decrease(value: T): void;
    has(value: T): boolean;
    get(value: T): number;
}
