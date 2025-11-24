import * as flatbuffers from 'flatbuffers';
import { Vec3d } from "./vec3d.js";
export declare class Arc3d {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Arc3d;
    center(obj?: Vec3d): Vec3d | null;
    axis(obj?: Vec3d): Vec3d | null;
    refDirection(obj?: Vec3d): Vec3d | null;
    radius(): number;
    mutate_radius(value: number): boolean;
    angle(): number;
    mutate_angle(value: number): boolean;
    static sizeOf(): number;
    static createArc3d(builder: flatbuffers.Builder, center_x: number, center_y: number, center_z: number, axis_x: number, axis_y: number, axis_z: number, refDirection_x: number, refDirection_y: number, refDirection_z: number, radius: number, angle: number): flatbuffers.Offset;
}
