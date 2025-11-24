import * as flatbuffers from 'flatbuffers';
import { BoltType } from "./bolt-type.js";
export declare class BoltTop {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): BoltTop;
    topDiameter(): number;
    mutate_topDiameter(value: number): boolean;
    thickness(): number;
    mutate_thickness(value: number): boolean;
    diameter(): number;
    mutate_diameter(value: number): boolean;
    length(): number;
    mutate_length(value: number): boolean;
    type(): BoltType;
    mutate_type(value: BoltType): boolean;
    static sizeOf(): number;
    static createBoltTop(builder: flatbuffers.Builder, topDiameter: number, thickness: number, diameter: number, length: number, type: BoltType): flatbuffers.Offset;
}
