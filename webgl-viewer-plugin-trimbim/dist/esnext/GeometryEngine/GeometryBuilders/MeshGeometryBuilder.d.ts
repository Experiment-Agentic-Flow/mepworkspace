import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { Ray, Vector3, Frustum } from "../ThreeMath";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { HitPoint } from "../HitPoint";
import { TrimbimGeometryType } from "../../interfaces";
export declare class MeshGeometryBuilder extends GeometryBuilder {
    readonly geometryType: TrimbimGeometryType;
    readonly producedType: ObjectType;
    triangleMeshes: (n: number) => Fbs.TriangleMesh | Fbs.TriangleMesh8 | Fbs.TexturedTriangleMesh | Fbs.TexturedTriangleMesh8;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
    prepareModelTypes(): void;
    calculateBufferSizes(mesh: Fbs.TriangleMesh | Fbs.TriangleMesh8 | Fbs.TexturedTriangleMesh | Fbs.TexturedTriangleMesh8): Geometry;
    build(mesh: Fbs.TriangleMesh | Fbs.TriangleMesh8, bufferGeometry: Geometry): Geometry;
    buildTexured(mesh: Fbs.TexturedTriangleMesh | Fbs.TexturedTriangleMesh8, type: TrimbimGeometryType, bufferGeometry: Geometry): Geometry;
    getVertex: (mesh: Fbs.TriangleMesh | Fbs.TriangleMesh8 | Fbs.TexturedTriangleMesh | Fbs.TexturedTriangleMesh8, type: Fbs.GeometryType, i: number, out: Vector3) => void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface: (meshIndex: number, ray: Ray) => HitPoint[];
    pickEdge: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (meshIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
export declare function getMesh(idx: number, type: TrimbimGeometryType, geometry: Fbs.ModelGeometry): Fbs.TexturedTriangleMesh | Fbs.TexturedTriangleMesh8 | Fbs.TriangleMesh | Fbs.TriangleMesh8;
export declare class Mesh8GeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TriangleMesh8;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    prepareModelTypes(): void;
}
export declare class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh;
    readonly producedType = ObjectType.MESH;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    prepareModelTypes(): void;
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
}
export declare class Mesh8TexturedGeometryBuilder extends MeshGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh8;
    readonly producedType = ObjectType.MESH;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    prepareModelTypes(): void;
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
}
