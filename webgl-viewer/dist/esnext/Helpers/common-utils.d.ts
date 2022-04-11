import { Vector3 } from "three";
/**
 * A utils file common for main thread and workers.
 * NB: Be careful what you import here, as it will be added to the web worker bundle.
 * In particular, do not use THREE.js here.
 */
export declare type TypedArray = Uint8Array | Uint8ClampedArray | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array;
export declare const MAX_16BIT_SIZE = 65536;
export declare function getPerspectiveViewWorldSize(fov: number, distance: number): number;
export declare function iterate<T>(array: T[] | T, loop: (o: T, i: number) => void): void;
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
}
