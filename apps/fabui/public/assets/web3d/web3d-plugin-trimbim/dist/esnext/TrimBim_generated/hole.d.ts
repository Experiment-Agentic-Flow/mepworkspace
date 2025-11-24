import * as flatbuffers from 'flatbuffers';
export declare class Hole {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Hole;
    offset(): number;
    mutate_offset(value: number): boolean;
    length(): number;
    mutate_length(value: number): boolean;
    diameter(): number;
    mutate_diameter(value: number): boolean;
    xslot(): number;
    mutate_xslot(value: number): boolean;
    yslot(): number;
    mutate_yslot(value: number): boolean;
    static sizeOf(): number;
    static createHole(builder: flatbuffers.Builder, offset: number, length: number, diameter: number, xslot: number, yslot: number): flatbuffers.Offset;
}
