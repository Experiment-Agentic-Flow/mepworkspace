import { GeometryBuilder, GeometryData, GeometryDataPrototype } from "./GeometryBuilder";
import { Frustum, Ray, Vector3 } from "three";
import { HitPoint } from "../HitPoint";
import { TrimbimGeometryType } from "../../common";
import { GeometryType } from "@technology/webgl-viewer/dist/esnext/common";
import { ModelGeometry, TexturedTriangleMesh, TexturedTriangleMesh8, TriangleMesh, TriangleMesh8 } from "../../TrimBim_generated";
export declare class MeshGeometryBuilder extends GeometryBuilder {
    geometryType: TrimbimGeometryType;
    readonly snapGeometryType = GeometryType.MESH;
    triangleMeshes: (n: number) => TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
    createGeometryPrototypes(): void;
    createGeometryPrototype(mesh: TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8): GeometryDataPrototype;
    build(mesh: TriangleMesh | TriangleMesh8, bufferGeometry: GeometryData): void;
    buildTexured(mesh: TexturedTriangleMesh | TexturedTriangleMesh8, type: TrimbimGeometryType, bufferGeometry: GeometryData): void;
    getVertex: (mesh: TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8, type: TrimbimGeometryType, i: number, out: Vector3) => void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace: (meshIndex: number, ray: Ray) => HitPoint[];
    pickLine: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
export declare function getMesh(idx: number, type: TrimbimGeometryType, geometry: ModelGeometry): TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8;
export declare class Mesh8GeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TriangleMesh8;
    constructor(modelId: string, geometry: ModelGeometry);
    createGeometryPrototypes(): void;
}
export declare class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh;
    constructor(modelId: string, geometry: ModelGeometry);
    createGeometryPrototypes(): void;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
}
export declare class Mesh8TexturedGeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh8;
    constructor(modelId: string, geometry: ModelGeometry);
    createGeometryPrototypes(): void;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
}
