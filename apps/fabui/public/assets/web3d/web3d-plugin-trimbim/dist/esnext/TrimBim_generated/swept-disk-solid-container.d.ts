import * as flatbuffers from 'flatbuffers';
import { Directrix } from "./directrix.js";
export declare class SweptDiskSolidContainer {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): SweptDiskSolidContainer;
    static getRootAsSweptDiskSolidContainer(bb: flatbuffers.ByteBuffer, obj?: SweptDiskSolidContainer): SweptDiskSolidContainer;
    static getSizePrefixedRootAsSweptDiskSolidContainer(bb: flatbuffers.ByteBuffer, obj?: SweptDiskSolidContainer): SweptDiskSolidContainer;
    directrices(index: number, obj?: Directrix): Directrix | null;
    directricesLength(): number;
    radius(index: number): number | null;
    radiusLength(): number;
    radiusArray(): Float64Array | null;
    static startSweptDiskSolidContainer(builder: flatbuffers.Builder): void;
    static addDirectrices(builder: flatbuffers.Builder, directricesOffset: flatbuffers.Offset): void;
    static createDirectricesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startDirectricesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addRadius(builder: flatbuffers.Builder, radiusOffset: flatbuffers.Offset): void;
    static createRadiusVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createRadiusVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startRadiusVector(builder: flatbuffers.Builder, numElems: number): void;
    static endSweptDiskSolidContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createSweptDiskSolidContainer(builder: flatbuffers.Builder, directricesOffset: flatbuffers.Offset, radiusOffset: flatbuffers.Offset): flatbuffers.Offset;
}
