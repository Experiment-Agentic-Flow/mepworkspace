import * as flatbuffers from 'flatbuffers';
export declare class Vec2d {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Vec2d;
    x(): number;
    mutate_x(value: number): boolean;
    y(): number;
    mutate_y(value: number): boolean;
    static sizeOf(): number;
    static createVec2d(builder: flatbuffers.Builder, x: number, y: number): flatbuffers.Offset;
}
