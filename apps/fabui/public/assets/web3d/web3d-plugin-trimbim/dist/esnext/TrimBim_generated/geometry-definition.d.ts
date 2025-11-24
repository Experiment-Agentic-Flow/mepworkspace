import * as flatbuffers from 'flatbuffers';
import { AABB3f } from "./aabb3f.js";
import { GeometryType } from "./geometry-type.js";
export declare class GeometryDefinition {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): GeometryDefinition;
    type(): GeometryType;
    mutate_type(value: GeometryType): boolean;
    index(): number;
    mutate_index(value: number): boolean;
    boundingBox(obj?: AABB3f): AABB3f | null;
    static sizeOf(): number;
    static createGeometryDefinition(builder: flatbuffers.Builder, type: GeometryType, index: number, boundingBox_min_x: number, boundingBox_min_y: number, boundingBox_min_z: number, boundingBox_max_x: number, boundingBox_max_y: number, boundingBox_max_z: number): flatbuffers.Offset;
}
