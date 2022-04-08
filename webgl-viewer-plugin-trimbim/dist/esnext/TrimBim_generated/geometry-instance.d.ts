import * as flatbuffers from 'flatbuffers';
export declare class GeometryInstance {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GeometryInstance;
    localPlacementId(): number;
    mutate_localPlacementId(value: number): boolean;
    entityId(): number;
    mutate_entityId(value: number): boolean;
    definitionId(): number;
    mutate_definitionId(value: number): boolean;
    surfaceMaterialId(): number;
    mutate_surfaceMaterialId(value: number): boolean;
    layerId(): number;
    mutate_layerId(value: number): boolean;
    static sizeOf(): number;
    static createGeometryInstance(builder: flatbuffers.Builder, localPlacementId: number, entityId: number, definitionId: number, surfaceMaterialId: number, layerId: number): flatbuffers.Offset;
}
