import * as flatbuffers from 'flatbuffers';
import { Vec3f } from "./vec3f.js";
export declare class Line3f {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Line3f;
    start(obj?: Vec3f): Vec3f | null;
    end(obj?: Vec3f): Vec3f | null;
    static sizeOf(): number;
    static createLine3f(builder: flatbuffers.Builder, start_x: number, start_y: number, start_z: number, end_x: number, end_y: number, end_z: number): flatbuffers.Offset;
}
