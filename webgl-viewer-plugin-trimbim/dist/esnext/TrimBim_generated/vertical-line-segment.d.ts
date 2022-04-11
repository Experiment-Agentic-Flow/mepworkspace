import * as flatbuffers from 'flatbuffers';
export declare class VerticalLineSegment {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): VerticalLineSegment;
    static getRootAsVerticalLineSegment(bb: flatbuffers.ByteBuffer, obj?: VerticalLineSegment): VerticalLineSegment;
    static getSizePrefixedRootAsVerticalLineSegment(bb: flatbuffers.ByteBuffer, obj?: VerticalLineSegment): VerticalLineSegment;
    startTag(): string | null;
    startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    endTag(): string | null;
    endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    startDistAlong(): number;
    mutate_startDistAlong(value: number): boolean;
    horizontalLength(): number;
    mutate_horizontalLength(value: number): boolean;
    startHeight(): number;
    mutate_startHeight(value: number): boolean;
    startGradient(): number;
    mutate_startGradient(value: number): boolean;
    static startVerticalLineSegment(builder: flatbuffers.Builder): void;
    static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
    static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
    static addStartDistAlong(builder: flatbuffers.Builder, startDistAlong: number): void;
    static addHorizontalLength(builder: flatbuffers.Builder, horizontalLength: number): void;
    static addStartHeight(builder: flatbuffers.Builder, startHeight: number): void;
    static addStartGradient(builder: flatbuffers.Builder, startGradient: number): void;
    static endVerticalLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createVerticalLineSegment(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset, endTagOffset: flatbuffers.Offset, startDistAlong: number, horizontalLength: number, startHeight: number, startGradient: number): flatbuffers.Offset;
}
