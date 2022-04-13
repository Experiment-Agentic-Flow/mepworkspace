import * as flatbuffers from 'flatbuffers';
export declare class Washer {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Washer;
    offset(): number;
    mutate_offset(value: number): boolean;
    innerDiameter(): number;
    mutate_innerDiameter(value: number): boolean;
    outerDiameter(): number;
    mutate_outerDiameter(value: number): boolean;
    thickness(): number;
    mutate_thickness(value: number): boolean;
    static sizeOf(): number;
    static createWasher(builder: flatbuffers.Builder, offset: number, innerDiameter: number, outerDiameter: number, thickness: number): flatbuffers.Offset;
}
