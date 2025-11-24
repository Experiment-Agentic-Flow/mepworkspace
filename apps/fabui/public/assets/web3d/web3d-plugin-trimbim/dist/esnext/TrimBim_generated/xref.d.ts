import * as flatbuffers from 'flatbuffers';
import { Vec3d } from "./vec3d.js";
export declare class XRef {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): XRef;
    static getRootAsXRef(bb: flatbuffers.ByteBuffer, obj?: XRef): XRef;
    static getSizePrefixedRootAsXRef(bb: flatbuffers.ByteBuffer, obj?: XRef): XRef;
    filename(): string | null;
    filename(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
    origin(obj?: Vec3d): Vec3d | null;
    axisX(obj?: Vec3d): Vec3d | null;
    axisY(obj?: Vec3d): Vec3d | null;
    axisZ(obj?: Vec3d): Vec3d | null;
    scale(obj?: Vec3d): Vec3d | null;
    static startXRef(builder: flatbuffers.Builder): void;
    static addFilename(builder: flatbuffers.Builder, filenameOffset: flatbuffers.Offset): void;
    static addOrigin(builder: flatbuffers.Builder, originOffset: flatbuffers.Offset): void;
    static addAxisX(builder: flatbuffers.Builder, axisXOffset: flatbuffers.Offset): void;
    static addAxisY(builder: flatbuffers.Builder, axisYOffset: flatbuffers.Offset): void;
    static addAxisZ(builder: flatbuffers.Builder, axisZOffset: flatbuffers.Offset): void;
    static addScale(builder: flatbuffers.Builder, scaleOffset: flatbuffers.Offset): void;
    static endXRef(builder: flatbuffers.Builder): flatbuffers.Offset;
}
