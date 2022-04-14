import * as flatbuffers from 'flatbuffers';
export declare class UV {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): UV;
    u(): number;
    mutate_u(value: number): boolean;
    v(): number;
    mutate_v(value: number): boolean;
    static sizeOf(): number;
    static createUV(builder: flatbuffers.Builder, u: number, v: number): flatbuffers.Offset;
}
