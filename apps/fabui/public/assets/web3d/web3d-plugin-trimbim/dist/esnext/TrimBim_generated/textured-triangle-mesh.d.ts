import * as flatbuffers from 'flatbuffers';
import { IndexedVertex } from "./indexed-vertex.js";
import { UV } from "./uv.js";
import { Vec3f } from "./vec3f.js";
export declare class TexturedTriangleMesh {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): TexturedTriangleMesh;
    static getRootAsTexturedTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TexturedTriangleMesh): TexturedTriangleMesh;
    static getSizePrefixedRootAsTexturedTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TexturedTriangleMesh): TexturedTriangleMesh;
    positions(index: number, obj?: Vec3f): Vec3f | null;
    positionsLength(): number;
    normals(index: number, obj?: Vec3f): Vec3f | null;
    normalsLength(): number;
    uvs(index: number, obj?: UV): UV | null;
    uvsLength(): number;
    vertices(index: number, obj?: IndexedVertex): IndexedVertex | null;
    verticesLength(): number;
    indices(index: number): number | null;
    indicesLength(): number;
    indicesArray(): Uint16Array | null;
    static startTexturedTriangleMesh(builder: flatbuffers.Builder): void;
    static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
    static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
    static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addUvs(builder: flatbuffers.Builder, uvsOffset: flatbuffers.Offset): void;
    static startUvsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
    static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
    static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint16Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endTexturedTriangleMesh(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createTexturedTriangleMesh(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset, normalsOffset: flatbuffers.Offset, uvsOffset: flatbuffers.Offset, verticesOffset: flatbuffers.Offset, indicesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
