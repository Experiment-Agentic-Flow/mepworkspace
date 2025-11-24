import * as flatbuffers from 'flatbuffers';
import { Vec3f } from "./vec3f.js";
export declare class Polyline3f {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Polyline3f;
    static getRootAsPolyline3f(bb: flatbuffers.ByteBuffer, obj?: Polyline3f): Polyline3f;
    static getSizePrefixedRootAsPolyline3f(bb: flatbuffers.ByteBuffer, obj?: Polyline3f): Polyline3f;
    points(index: number, obj?: Vec3f): Vec3f | null;
    pointsLength(): number;
    static startPolyline3f(builder: flatbuffers.Builder): void;
    static addPoints(builder: flatbuffers.Builder, pointsOffset: flatbuffers.Offset): void;
    static startPointsVector(builder: flatbuffers.Builder, numElems: number): void;
    static endPolyline3f(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createPolyline3f(builder: flatbuffers.Builder, pointsOffset: flatbuffers.Offset): flatbuffers.Offset;
}
