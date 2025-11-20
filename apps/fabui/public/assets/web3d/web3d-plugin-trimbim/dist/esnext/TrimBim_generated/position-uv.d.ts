import * as flatbuffers from 'flatbuffers';
import { UV } from "./uv.js";
import { Vec3f } from "./vec3f.js";
export declare class PositionUV {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): PositionUV;
    position(obj?: Vec3f): Vec3f | null;
    uv(obj?: UV): UV | null;
    static sizeOf(): number;
    static createPositionUV(builder: flatbuffers.Builder, position_x: number, position_y: number, position_z: number, uv_u: number, uv_v: number): flatbuffers.Offset;
}
