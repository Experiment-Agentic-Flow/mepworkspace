import * as flatbuffers from 'flatbuffers';
import { Vec2d } from "./vec2d.js";
export declare class TexturedBillboard {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): TexturedBillboard;
    leftUpXy(obj?: Vec2d): Vec2d | null;
    leftUpUv(obj?: Vec2d): Vec2d | null;
    rightDownXy(obj?: Vec2d): Vec2d | null;
    rightDownUv(obj?: Vec2d): Vec2d | null;
    isInWorldUnits(): boolean;
    mutate_IsInWorldUnits(value: boolean): boolean;
    static sizeOf(): number;
    static createTexturedBillboard(builder: flatbuffers.Builder, leftUpXY_x: number, leftUpXY_y: number, leftUpUV_x: number, leftUpUV_y: number, rightDownXY_x: number, rightDownXY_y: number, rightDownUV_x: number, rightDownUV_y: number, IsInWorldUnits: boolean): flatbuffers.Offset;
}
