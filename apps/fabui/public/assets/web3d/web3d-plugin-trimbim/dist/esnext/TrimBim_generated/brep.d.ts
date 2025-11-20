import * as flatbuffers from 'flatbuffers';
import { InnerWire } from "./inner-wire.js";
import { OuterWire } from "./outer-wire.js";
import { Vec3f } from "./vec3f.js";
export declare class BRep {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): BRep;
    static getRootAsBRep(bb: flatbuffers.ByteBuffer, obj?: BRep): BRep;
    static getSizePrefixedRootAsBRep(bb: flatbuffers.ByteBuffer, obj?: BRep): BRep;
    outerWires(index: number, obj?: OuterWire): OuterWire | null;
    outerWiresLength(): number;
    innerWires(index: number, obj?: InnerWire): InnerWire | null;
    innerWiresLength(): number;
    vertices(index: number, obj?: Vec3f): Vec3f | null;
    verticesLength(): number;
    static startBRep(builder: flatbuffers.Builder): void;
    static addOuterWires(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset): void;
    static createOuterWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startOuterWiresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addInnerWires(builder: flatbuffers.Builder, innerWiresOffset: flatbuffers.Offset): void;
    static createInnerWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startInnerWiresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
    static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endBRep(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createBRep(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset, innerWiresOffset: flatbuffers.Offset, verticesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
