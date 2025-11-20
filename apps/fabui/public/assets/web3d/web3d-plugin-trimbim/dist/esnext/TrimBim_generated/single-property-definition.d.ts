import * as flatbuffers from 'flatbuffers';
import { PropertyType } from "./property-type.js";
export declare class SinglePropertyDefinition {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): SinglePropertyDefinition;
    name(): number;
    mutate_name(value: number): boolean;
    type(): PropertyType;
    mutate_type(value: PropertyType): boolean;
    static sizeOf(): number;
    static createSinglePropertyDefinition(builder: flatbuffers.Builder, name: number, type: PropertyType): flatbuffers.Offset;
}
