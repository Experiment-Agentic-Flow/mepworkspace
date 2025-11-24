import * as flatbuffers from 'flatbuffers';
import { HierarchyType } from "./hierarchy-type.js";
export declare class HierarchyNode {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): HierarchyNode;
    parentElementId(): number;
    mutate_parentElementId(value: number): boolean;
    childElementId(): number;
    mutate_childElementId(value: number): boolean;
    type(): HierarchyType;
    mutate_type(value: HierarchyType): boolean;
    static sizeOf(): number;
    static createHierarchyNode(builder: flatbuffers.Builder, parentElementId: number, childElementId: number, type: HierarchyType): flatbuffers.Offset;
}
