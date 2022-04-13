import * as flatbuffers from 'flatbuffers';
export declare class Vec3d {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Vec3d;
    x(): number;
    mutate_x(value: number): boolean;
    y(): number;
    mutate_y(value: number): boolean;
    z(): number;
    mutate_z(value: number): boolean;
    static sizeOf(): number;
    static createVec3d(builder: flatbuffers.Builder, x: number, y: number, z: number): flatbuffers.Offset;
}
