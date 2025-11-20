import * as flatbuffers from 'flatbuffers';
import { Vec3d } from "./vec3d.js";
import { Vec3f } from "./vec3f.js";
export declare class Placement3 {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Placement3;
    origin(obj?: Vec3d): Vec3d | null;
    xAxis(obj?: Vec3f): Vec3f | null;
    yAxis(obj?: Vec3f): Vec3f | null;
    static sizeOf(): number;
    static createPlacement3(builder: flatbuffers.Builder, origin_x: number, origin_y: number, origin_z: number, xAxis_x: number, xAxis_y: number, xAxis_z: number, yAxis_x: number, yAxis_y: number, yAxis_z: number): flatbuffers.Offset;
}
