import * as flatbuffers from 'flatbuffers';
import { InnerWire } from "./inner-wire.js";
import { OuterWire } from "./outer-wire.js";
import { PositionUV } from "./position-uv.js";
export declare class BRepWithUV {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): BRepWithUV;
    static getRootAsBRepWithUV(bb: flatbuffers.ByteBuffer, obj?: BRepWithUV): BRepWithUV;
    static getSizePrefixedRootAsBRepWithUV(bb: flatbuffers.ByteBuffer, obj?: BRepWithUV): BRepWithUV;
    outerWires(index: number, obj?: OuterWire): OuterWire | null;
    outerWiresLength(): number;
    innerWires(index: number, obj?: InnerWire): InnerWire | null;
    innerWiresLength(): number;
    vertices(index: number, obj?: PositionUV): PositionUV | null;
    verticesLength(): number;
    static startBRepWithUV(builder: flatbuffers.Builder): void;
    static addOuterWires(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset): void;
    static createOuterWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startOuterWiresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addInnerWires(builder: flatbuffers.Builder, innerWiresOffset: flatbuffers.Offset): void;
    static createInnerWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startInnerWiresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
    static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endBRepWithUV(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createBRepWithUV(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset, innerWiresOffset: flatbuffers.Offset, verticesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
