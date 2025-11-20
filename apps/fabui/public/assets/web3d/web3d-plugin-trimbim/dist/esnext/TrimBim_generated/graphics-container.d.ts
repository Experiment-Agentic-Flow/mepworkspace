import * as flatbuffers from 'flatbuffers';
import { Arc3f } from "./arc3f.js";
import { Line3f } from "./line3f.js";
export declare class GraphicsContainer {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GraphicsContainer;
    static getRootAsGraphicsContainer(bb: flatbuffers.ByteBuffer, obj?: GraphicsContainer): GraphicsContainer;
    static getSizePrefixedRootAsGraphicsContainer(bb: flatbuffers.ByteBuffer, obj?: GraphicsContainer): GraphicsContainer;
    lineSegments(index: number, obj?: Line3f): Line3f | null;
    lineSegmentsLength(): number;
    arcs(index: number, obj?: Arc3f): Arc3f | null;
    arcsLength(): number;
    static startGraphicsContainer(builder: flatbuffers.Builder): void;
    static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
    static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addArcs(builder: flatbuffers.Builder, arcsOffset: flatbuffers.Offset): void;
    static startArcsVector(builder: flatbuffers.Builder, numElems: number): void;
    static endGraphicsContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createGraphicsContainer(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset, arcsOffset: flatbuffers.Offset): flatbuffers.Offset;
}
