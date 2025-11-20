import * as flatbuffers from 'flatbuffers';
export declare class MetadataEntry {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): MetadataEntry;
    static getRootAsMetadataEntry(bb: flatbuffers.ByteBuffer, obj?: MetadataEntry): MetadataEntry;
    static getSizePrefixedRootAsMetadataEntry(bb: flatbuffers.ByteBuffer, obj?: MetadataEntry): MetadataEntry;
    key(): string | null;
    key(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    value(): string | null;
    value(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    static startMetadataEntry(builder: flatbuffers.Builder): void;
    static addKey(builder: flatbuffers.Builder, keyOffset: flatbuffers.Offset): void;
    static addValue(builder: flatbuffers.Builder, valueOffset: flatbuffers.Offset): void;
    static endMetadataEntry(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createMetadataEntry(builder: flatbuffers.Builder, keyOffset: flatbuffers.Offset, valueOffset: flatbuffers.Offset): flatbuffers.Offset;
}
