import { Geometry } from "./GeometryBuilder";
import { Vector3 } from "../ThreeMath";
import { TrimbimGeometryType } from "../../interfaces";
export interface ICounters {
    index_count: number;
    vertex_count: number;
    vertex_length: number;
    uv_length: number;
    normal_count: number;
    normal_length: number;
}
export declare const buildQuad: (vertexIndices: Uint16Array, data: Float32Array, i: number, type: TrimbimGeometryType, geometry: Geometry, counters: ICounters) => void;
export declare const buildTriangle: (vertexIndices: Uint16Array, data: Float32Array, type: TrimbimGeometryType, geometry: Geometry, counters: ICounters) => void;
export declare const buildPoly: (vertexIndices: Uint16Array, data: Float32Array, i: number, type: TrimbimGeometryType, geometry: Geometry, counters: ICounters) => void;
export declare const getNormal: (points: Float32Array, target: Vector3, count: number, offset?: number) => void;
export declare const getNormalFromTrimBIM: (target: Vector3, data: Float32Array, vertexIndices: Uint16Array, indexOffset: number) => void;
export declare const projectPoints: (points: Float32Array, normal: Vector3, count: number, offset?: number) => Float32Array;
