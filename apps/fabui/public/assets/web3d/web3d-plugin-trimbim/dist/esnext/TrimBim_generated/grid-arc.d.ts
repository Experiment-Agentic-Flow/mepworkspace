import * as flatbuffers from 'flatbuffers';
import { Arc3d } from "./arc3d.js";
export declare class GridArc {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GridArc;
    static getRootAsGridArc(bb: flatbuffers.ByteBuffer, obj?: GridArc): GridArc;
    static getSizePrefixedRootAsGridArc(bb: flatbuffers.ByteBuffer, obj?: GridArc): GridArc;
    axisTag(): string | null;
    axisTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    arc(obj?: Arc3d): Arc3d | null;
    static startGridArc(builder: flatbuffers.Builder): void;
    static addAxisTag(builder: flatbuffers.Builder, axisTagOffset: flatbuffers.Offset): void;
    static addArc(builder: flatbuffers.Builder, arcOffset: flatbuffers.Offset): void;
    static endGridArc(builder: flatbuffers.Builder): flatbuffers.Offset;
}
