import * as flatbuffers from 'flatbuffers';
export declare class CoordinateGeometryPoint {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): CoordinateGeometryPoint;
    static getRootAsCoordinateGeometryPoint(bb: flatbuffers.ByteBuffer, obj?: CoordinateGeometryPoint): CoordinateGeometryPoint;
    static getSizePrefixedRootAsCoordinateGeometryPoint(bb: flatbuffers.ByteBuffer, obj?: CoordinateGeometryPoint): CoordinateGeometryPoint;
    name(): string | null;
    name(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    symbol(): string | null;
    symbol(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    static startCoordinateGeometryPoint(builder: flatbuffers.Builder): void;
    static addName(builder: flatbuffers.Builder, nameOffset: flatbuffers.Offset): void;
    static addSymbol(builder: flatbuffers.Builder, symbolOffset: flatbuffers.Offset): void;
    static endCoordinateGeometryPoint(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createCoordinateGeometryPoint(builder: flatbuffers.Builder, nameOffset: flatbuffers.Offset, symbolOffset: flatbuffers.Offset): flatbuffers.Offset;
}
