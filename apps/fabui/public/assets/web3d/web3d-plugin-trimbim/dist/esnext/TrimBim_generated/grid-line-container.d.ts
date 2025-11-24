import * as flatbuffers from 'flatbuffers';
import { GridArc } from "./grid-arc.js";
import { GridLineSegment } from "./grid-line-segment.js";
export declare class GridLineContainer {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GridLineContainer;
    static getRootAsGridLineContainer(bb: flatbuffers.ByteBuffer, obj?: GridLineContainer): GridLineContainer;
    static getSizePrefixedRootAsGridLineContainer(bb: flatbuffers.ByteBuffer, obj?: GridLineContainer): GridLineContainer;
    gridLineSegments(index: number, obj?: GridLineSegment): GridLineSegment | null;
    gridLineSegmentsLength(): number;
    gridArcs(index: number, obj?: GridArc): GridArc | null;
    gridArcsLength(): number;
    static startGridLineContainer(builder: flatbuffers.Builder): void;
    static addGridLineSegments(builder: flatbuffers.Builder, gridLineSegmentsOffset: flatbuffers.Offset): void;
    static createGridLineSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startGridLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addGridArcs(builder: flatbuffers.Builder, gridArcsOffset: flatbuffers.Offset): void;
    static createGridArcsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startGridArcsVector(builder: flatbuffers.Builder, numElems: number): void;
    static endGridLineContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createGridLineContainer(builder: flatbuffers.Builder, gridLineSegmentsOffset: flatbuffers.Offset, gridArcsOffset: flatbuffers.Offset): flatbuffers.Offset;
}
