import * as flatbuffers from 'flatbuffers';
export declare class ProductBinding {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): ProductBinding;
    entityId(): number;
    mutate_entityId(value: number): boolean;
    productId(): number;
    mutate_productId(value: number): boolean;
    static sizeOf(): number;
    static createProductBinding(builder: flatbuffers.Builder, entityId: number, productId: number): flatbuffers.Offset;
}
