import * as flatbuffers from 'flatbuffers';
import { IdentifierType } from "./identifier-type.js";
import { Placement3 } from "./placement3.js";
export declare class Entity {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Entity;
    type(): IdentifierType;
    mutate_type(value: IdentifierType): boolean;
    identifierIndex(): number;
    mutate_identifierIndex(value: number): boolean;
    classIndex(): number;
    mutate_classIndex(value: number): boolean;
    globalPlacement(obj?: Placement3): Placement3 | null;
    static sizeOf(): number;
    static createEntity(builder: flatbuffers.Builder, type: IdentifierType, identifierIndex: number, classIndex: number, globalPlacement_origin_x: number, globalPlacement_origin_y: number, globalPlacement_origin_z: number, globalPlacement_xAxis_x: number, globalPlacement_xAxis_y: number, globalPlacement_xAxis_z: number, globalPlacement_yAxis_x: number, globalPlacement_yAxis_y: number, globalPlacement_yAxis_z: number): flatbuffers.Offset;
}
