import * as flatbuffers from 'flatbuffers';
export declare class Product {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Product;
    owner(): number;
    mutate_owner(value: number): boolean;
    history(): number;
    mutate_history(value: number): boolean;
    name(): number;
    mutate_name(value: number): boolean;
    description(): number;
    mutate_description(value: number): boolean;
    objectType(): number;
    mutate_objectType(value: number): boolean;
    static sizeOf(): number;
    static createProduct(builder: flatbuffers.Builder, owner: number, history: number, name: number, description: number, objectType: number): flatbuffers.Offset;
}
