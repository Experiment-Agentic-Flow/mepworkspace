import * as flatbuffers from 'flatbuffers';
export declare class OuterWire {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): OuterWire;
    static getRootAsOuterWire(bb: flatbuffers.ByteBuffer, obj?: OuterWire): OuterWire;
    static getSizePrefixedRootAsOuterWire(bb: flatbuffers.ByteBuffer, obj?: OuterWire): OuterWire;
    vertexIndices(index: number): number | null;
    vertexIndicesLength(): number;
    vertexIndicesArray(): Uint16Array | null;
    static startOuterWire(builder: flatbuffers.Builder): void;
    static addVertexIndices(builder: flatbuffers.Builder, vertexIndicesOffset: flatbuffers.Offset): void;
    static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint16Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startVertexIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endOuterWire(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createOuterWire(builder: flatbuffers.Builder, vertexIndicesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
