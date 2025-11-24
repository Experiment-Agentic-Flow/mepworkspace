import * as flatbuffers from 'flatbuffers';
import { TextureType } from "./texture-type.js";
export declare class Texture {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Texture;
    static getRootAsTexture(bb: flatbuffers.ByteBuffer, obj?: Texture): Texture;
    static getSizePrefixedRootAsTexture(bb: flatbuffers.ByteBuffer, obj?: Texture): Texture;
    type(): TextureType;
    mutate_type(value: TextureType): boolean;
    bytes(index: number): number | null;
    bytesLength(): number;
    bytesArray(): Int8Array | null;
    static startTexture(builder: flatbuffers.Builder): void;
    static addType(builder: flatbuffers.Builder, type: TextureType): void;
    static addBytes(builder: flatbuffers.Builder, bytesOffset: flatbuffers.Offset): void;
    static createBytesVector(builder: flatbuffers.Builder, data: number[] | Int8Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createBytesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startBytesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endTexture(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createTexture(builder: flatbuffers.Builder, type: TextureType, bytesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
