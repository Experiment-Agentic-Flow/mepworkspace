import * as flatbuffers from 'flatbuffers';
import { Vec3f } from "./vec3f.js";
export declare class PositionNormal {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): PositionNormal;
    position(obj?: Vec3f): Vec3f | null;
    normal(obj?: Vec3f): Vec3f | null;
    static sizeOf(): number;
    static createPositionNormal(builder: flatbuffers.Builder, position_x: number, position_y: number, position_z: number, normal_x: number, normal_y: number, normal_z: number): flatbuffers.Offset;
}
