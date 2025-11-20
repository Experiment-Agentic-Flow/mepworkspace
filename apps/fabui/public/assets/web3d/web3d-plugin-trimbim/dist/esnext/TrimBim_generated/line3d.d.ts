import * as flatbuffers from 'flatbuffers';
import { Vec3d } from "./vec3d.js";
export declare class Line3d {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Line3d;
    start(obj?: Vec3d): Vec3d | null;
    end(obj?: Vec3d): Vec3d | null;
    static sizeOf(): number;
    static createLine3d(builder: flatbuffers.Builder, start_x: number, start_y: number, start_z: number, end_x: number, end_y: number, end_z: number): flatbuffers.Offset;
}
