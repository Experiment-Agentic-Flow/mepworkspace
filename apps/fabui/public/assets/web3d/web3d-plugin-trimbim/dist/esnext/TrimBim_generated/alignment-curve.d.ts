import * as flatbuffers from 'flatbuffers';
import { HorizontalCurve } from "./horizontal-curve.js";
import { VerticalCurve } from "./vertical-curve.js";
export declare class AlignmentCurve {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): AlignmentCurve;
    static getRootAsAlignmentCurve(bb: flatbuffers.ByteBuffer, obj?: AlignmentCurve): AlignmentCurve;
    static getSizePrefixedRootAsAlignmentCurve(bb: flatbuffers.ByteBuffer, obj?: AlignmentCurve): AlignmentCurve;
    horizontalCurve(obj?: HorizontalCurve): HorizontalCurve | null;
    verticalCurve(obj?: VerticalCurve): VerticalCurve | null;
    name(): string | null;
    name(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    static startAlignmentCurve(builder: flatbuffers.Builder): void;
    static addHorizontalCurve(builder: flatbuffers.Builder, horizontalCurveOffset: flatbuffers.Offset): void;
    static addVerticalCurve(builder: flatbuffers.Builder, verticalCurveOffset: flatbuffers.Offset): void;
    static addName(builder: flatbuffers.Builder, nameOffset: flatbuffers.Offset): void;
    static endAlignmentCurve(builder: flatbuffers.Builder): flatbuffers.Offset;
}
