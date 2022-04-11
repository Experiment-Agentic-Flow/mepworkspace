import * as flatbuffers from 'flatbuffers';
export declare class BillboardText {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): BillboardText;
    static getRootAsBillboardText(bb: flatbuffers.ByteBuffer, obj?: BillboardText): BillboardText;
    static getSizePrefixedRootAsBillboardText(bb: flatbuffers.ByteBuffer, obj?: BillboardText): BillboardText;
    textStyleId(): number;
    mutate_textStyleId(value: number): boolean;
    text(): string | null;
    text(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    static startBillboardText(builder: flatbuffers.Builder): void;
    static addTextStyleId(builder: flatbuffers.Builder, textStyleId: number): void;
    static addText(builder: flatbuffers.Builder, textOffset: flatbuffers.Offset): void;
    static endBillboardText(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createBillboardText(builder: flatbuffers.Builder, textStyleId: number, textOffset: flatbuffers.Offset): flatbuffers.Offset;
}
