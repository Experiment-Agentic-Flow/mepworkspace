import { ClipplaneSectionPickableGeometryBuilder, GeometryData, GeometryDataPrototype, LineLODType } from "./GeometryBuilder.js";
import { Frustum, Plane, Ray, Vector3 } from "three";
import { HitPoint } from "../worker-interfaces.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
import { ModelGeometry, TexturedTriangleMesh, TexturedTriangleMesh8, TriangleMesh, TriangleMesh8 } from "../../TrimBim_generated/index.js";
import { CenterPickableGeometryBuilder } from "./CenterPickableGeometryBuilder.js";
export declare class MeshGeometryBuilder extends CenterPickableGeometryBuilder implements ClipplaneSectionPickableGeometryBuilder {
    geometryType: TrimbimGeometryType;
    readonly snapGeometryType = GeometryType.MESH;
    readonly lineLODType: LineLODType;
    triangleMeshes: (n: number) => TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
    createGeometryPrototypes(): void;
    createGeometryPrototype(mesh: TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8): GeometryDataPrototype;
    build: (mesh: TriangleMesh | TriangleMesh8, bufferGeometry: GeometryData) => void;
    buildTexured: (mesh: TexturedTriangleMesh | TexturedTriangleMesh8, type: TrimbimGeometryType, bufferGeometry: GeometryData) => void;
    getVertex: (mesh: TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8, i: number, out: Vector3) => void;
    getVertexAveragedNormal: (positionIndex: number, vertexNormal: Vector3, triangleNormals: number[], trianglesForVertices: Map<number, number[]>, averagedNormal: Vector3) => Vector3;
    getTriangleNormals: (mesh: TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8) => number[];
    getTrianglesForVertices: (mesh: TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8) => Map<number, number[]>;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace: (meshIndex: number, ray: Ray) => HitPoint[];
    pickClipPlaneSectionLine: (geometryIndex: number, ray: Ray, frustum: Frustum, clipPlanes: Plane[]) => HitPoint[];
    pickClipPlaneSectionPoint: (geometryIndex: number, frustum: Frustum, clipPlanes: Plane[]) => HitPoint[];
    pickLine: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickCenterPoint: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    intersectCapsule(geometryIndex: number, capsule: Capsule, intersection: {
        normal: Vector3;
        depth: number;
    }): boolean;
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
