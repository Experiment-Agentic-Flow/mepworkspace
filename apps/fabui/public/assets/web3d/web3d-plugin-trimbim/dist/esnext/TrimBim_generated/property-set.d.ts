import * as flatbuffers from 'flatbuffers';
export declare class PropertySet {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): PropertySet;
    static getRootAsPropertySet(bb: flatbuffers.ByteBuffer, obj?: PropertySet): PropertySet;
    static getSizePrefixedRootAsPropertySet(bb: flatbuffers.ByteBuffer, obj?: PropertySet): PropertySet;
    definition(): number;
    mutate_definition(value: number): boolean;
    values(index: number): number | null;
    valuesLength(): number;
    valuesArray(): Uint32Array | null;
    entities(index: number): number | null;
    entitiesLength(): number;
    entitiesArray(): Uint32Array | null;
    static startPropertySet(builder: flatbuffers.Builder): void;
    static addDefinition(builder: flatbuffers.Builder, definition: number): void;
    static addValues(builder: flatbuffers.Builder, valuesOffset: flatbuffers.Offset): void;
    static createValuesVector(builder: flatbuffers.Builder, data: number[] | Uint32Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createValuesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startValuesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addEntities(builder: flatbuffers.Builder, entitiesOffset: flatbuffers.Offset): void;
    static createEntitiesVector(builder: flatbuffers.Builder, data: number[] | Uint32Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createEntitiesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startEntitiesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endPropertySet(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createPropertySet(builder: flatbuffers.Builder, definition: number, valuesOffset: flatbuffers.Offset, entitiesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
