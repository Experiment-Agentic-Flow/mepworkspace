import * as flatbuffers from 'flatbuffers';
export declare class IndexedVertex8 {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): IndexedVertex8;
    positionIndex(): number;
    mutate_positionIndex(value: number): boolean;
    normalIndex(): number;
    mutate_normalIndex(value: number): boolean;
    static sizeOf(): number;
    static createIndexedVertex8(builder: flatbuffers.Builder, positionIndex: number, normalIndex: number): flatbuffers.Offset;
}
