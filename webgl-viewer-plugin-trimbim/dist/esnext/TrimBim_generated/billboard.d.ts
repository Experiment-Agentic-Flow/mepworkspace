import * as flatbuffers from 'flatbuffers';
export declare class Billboard {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Billboard;
    static getRootAsBillboard(bb: flatbuffers.ByteBuffer, obj?: Billboard): Billboard;
    static getSizePrefixedRootAsBillboard(bb: flatbuffers.ByteBuffer, obj?: Billboard): Billboard;
    static startBillboard(builder: flatbuffers.Builder): void;
    static endBillboard(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createBillboard(builder: flatbuffers.Builder): flatbuffers.Offset;
}
