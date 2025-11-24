import * as flatbuffers from 'flatbuffers';
import { Vec3f } from "./vec3f.js";
export declare class Arc3f {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Arc3f;
    center(obj?: Vec3f): Vec3f | null;
    axis(obj?: Vec3f): Vec3f | null;
    refDirection(obj?: Vec3f): Vec3f | null;
    radius(): number;
    mutate_radius(value: number): boolean;
    angle(): number;
    mutate_angle(value: number): boolean;
    static sizeOf(): number;
    static createArc3f(builder: flatbuffers.Builder, center_x: number, center_y: number, center_z: number, axis_x: number, axis_y: number, axis_z: number, refDirection_x: number, refDirection_y: number, refDirection_z: number, radius: number, angle: number): flatbuffers.Offset;
}
