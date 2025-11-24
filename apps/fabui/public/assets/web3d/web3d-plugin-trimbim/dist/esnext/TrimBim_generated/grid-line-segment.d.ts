import * as flatbuffers from 'flatbuffers';
import { Line3d } from "./line3d.js";
export declare class GridLineSegment {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GridLineSegment;
    static getRootAsGridLineSegment(bb: flatbuffers.ByteBuffer, obj?: GridLineSegment): GridLineSegment;
    static getSizePrefixedRootAsGridLineSegment(bb: flatbuffers.ByteBuffer, obj?: GridLineSegment): GridLineSegment;
    axisTag(): string | null;
    axisTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    lineSegment(obj?: Line3d): Line3d | null;
    static startGridLineSegment(builder: flatbuffers.Builder): void;
    static addAxisTag(builder: flatbuffers.Builder, axisTagOffset: flatbuffers.Offset): void;
    static addLineSegment(builder: flatbuffers.Builder, lineSegmentOffset: flatbuffers.Offset): void;
    static endGridLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
}
