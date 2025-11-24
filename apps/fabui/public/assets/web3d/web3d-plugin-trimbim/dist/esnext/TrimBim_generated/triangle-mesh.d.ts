import * as flatbuffers from 'flatbuffers';
import { IndexedVertex } from "./indexed-vertex.js";
import { Vec3f } from "./vec3f.js";
export declare class TriangleMesh {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): TriangleMesh;
    static getRootAsTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TriangleMesh): TriangleMesh;
    static getSizePrefixedRootAsTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TriangleMesh): TriangleMesh;
    positions(index: number, obj?: Vec3f): Vec3f | null;
    positionsLength(): number;
    normals(index: number, obj?: Vec3f): Vec3f | null;
    normalsLength(): number;
    vertices(index: number, obj?: IndexedVertex): IndexedVertex | null;
    verticesLength(): number;
    indices(index: number): number | null;
    indicesLength(): number;
    indicesArray(): Uint16Array | null;
    static startTriangleMesh(builder: flatbuffers.Builder): void;
    static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
    static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
    static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
    static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
    static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint16Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endTriangleMesh(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createTriangleMesh(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset, normalsOffset: flatbuffers.Offset, verticesOffset: flatbuffers.Offset, indicesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
