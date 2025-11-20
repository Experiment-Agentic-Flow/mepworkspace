import * as flatbuffers from 'flatbuffers';
import { Vec3f } from "./vec3f.js";
export declare class AABB3f {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): AABB3f;
    min(obj?: Vec3f): Vec3f | null;
    max(obj?: Vec3f): Vec3f | null;
    static sizeOf(): number;
    static createAABB3f(builder: flatbuffers.Builder, min_x: number, min_y: number, min_z: number, max_x: number, max_y: number, max_z: number): flatbuffers.Offset;
}
