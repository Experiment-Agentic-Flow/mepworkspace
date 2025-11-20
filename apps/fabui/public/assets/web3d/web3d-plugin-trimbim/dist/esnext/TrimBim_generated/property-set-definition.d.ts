import * as flatbuffers from 'flatbuffers';
import { SinglePropertyDefinition } from "./single-property-definition.js";
export declare class PropertySetDefinition {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): PropertySetDefinition;
    static getRootAsPropertySetDefinition(bb: flatbuffers.ByteBuffer, obj?: PropertySetDefinition): PropertySetDefinition;
    static getSizePrefixedRootAsPropertySetDefinition(bb: flatbuffers.ByteBuffer, obj?: PropertySetDefinition): PropertySetDefinition;
    name(): number;
    mutate_name(value: number): boolean;
    properties(index: number, obj?: SinglePropertyDefinition): SinglePropertyDefinition | null;
    propertiesLength(): number;
    static startPropertySetDefinition(builder: flatbuffers.Builder): void;
    static addName(builder: flatbuffers.Builder, name: number): void;
    static addProperties(builder: flatbuffers.Builder, propertiesOffset: flatbuffers.Offset): void;
    static startPropertiesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endPropertySetDefinition(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createPropertySetDefinition(builder: flatbuffers.Builder, name: number, propertiesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
