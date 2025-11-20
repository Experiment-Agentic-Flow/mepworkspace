import * as flatbuffers from 'flatbuffers';
import { Arc3f } from "./arc3f.js";
import { Line3f } from "./line3f.js";
import { Polyline3f } from "./polyline3f.js";
import { SegmentType } from "./segment-type.js";
export declare class Directrix {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Directrix;
    static getRootAsDirectrix(bb: flatbuffers.ByteBuffer, obj?: Directrix): Directrix;
    static getSizePrefixedRootAsDirectrix(bb: flatbuffers.ByteBuffer, obj?: Directrix): Directrix;
    types(index: number): SegmentType | null;
    typesLength(): number;
    typesArray(): Int8Array | null;
    indexes(index: number): number | null;
    indexesLength(): number;
    indexesArray(): Uint32Array | null;
    lineSegments(index: number, obj?: Line3f): Line3f | null;
    lineSegmentsLength(): number;
    polyLines(index: number, obj?: Polyline3f): Polyline3f | null;
    polyLinesLength(): number;
    arcs(index: number, obj?: Arc3f): Arc3f | null;
    arcsLength(): number;
    static startDirectrix(builder: flatbuffers.Builder): void;
    static addTypes(builder: flatbuffers.Builder, typesOffset: flatbuffers.Offset): void;
    static createTypesVector(builder: flatbuffers.Builder, data: SegmentType[]): flatbuffers.Offset;
    static startTypesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addIndexes(builder: flatbuffers.Builder, indexesOffset: flatbuffers.Offset): void;
    static createIndexesVector(builder: flatbuffers.Builder, data: number[] | Uint32Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createIndexesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startIndexesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
    static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addPolyLines(builder: flatbuffers.Builder, polyLinesOffset: flatbuffers.Offset): void;
    static createPolyLinesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startPolyLinesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addArcs(builder: flatbuffers.Builder, arcsOffset: flatbuffers.Offset): void;
    static startArcsVector(builder: flatbuffers.Builder, numElems: number): void;
    static endDirectrix(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createDirectrix(builder: flatbuffers.Builder, typesOffset: flatbuffers.Offset, indexesOffset: flatbuffers.Offset, lineSegmentsOffset: flatbuffers.Offset, polyLinesOffset: flatbuffers.Offset, arcsOffset: flatbuffers.Offset): flatbuffers.Offset;
}
