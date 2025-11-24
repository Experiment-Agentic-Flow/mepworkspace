import * as flatbuffers from 'flatbuffers';
export declare class InnerWire {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): InnerWire;
    static getRootAsInnerWire(bb: flatbuffers.ByteBuffer, obj?: InnerWire): InnerWire;
    static getSizePrefixedRootAsInnerWire(bb: flatbuffers.ByteBuffer, obj?: InnerWire): InnerWire;
    outerWire(): number;
    mutate_outerWire(value: number): boolean;
    vertexIndices(index: number): number | null;
    vertexIndicesLength(): number;
    vertexIndicesArray(): Uint16Array | null;
    static startInnerWire(builder: flatbuffers.Builder): void;
    static addOuterWire(builder: flatbuffers.Builder, outerWire: number): void;
    static addVertexIndices(builder: flatbuffers.Builder, vertexIndicesOffset: flatbuffers.Offset): void;
    static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint16Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startVertexIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endInnerWire(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createInnerWire(builder: flatbuffers.Builder, outerWire: number, vertexIndicesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
