import * as flatbuffers from 'flatbuffers';
import { Vec2d } from "./vec2d.js";
export declare class HorizontalLineSegment {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalLineSegment;
    static getRootAsHorizontalLineSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalLineSegment): HorizontalLineSegment;
    static getSizePrefixedRootAsHorizontalLineSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalLineSegment): HorizontalLineSegment;
    startTag(): string | null;
    startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    endTag(): string | null;
    endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    startPoint(obj?: Vec2d): Vec2d | null;
    startDirection(): number;
    mutate_startDirection(value: number): boolean;
    segmentLength(): number;
    mutate_segmentLength(value: number): boolean;
    static startHorizontalLineSegment(builder: flatbuffers.Builder): void;
    static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
    static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
    static addStartPoint(builder: flatbuffers.Builder, startPointOffset: flatbuffers.Offset): void;
    static addStartDirection(builder: flatbuffers.Builder, startDirection: number): void;
    static addSegmentLength(builder: flatbuffers.Builder, segmentLength: number): void;
    static endHorizontalLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
}
