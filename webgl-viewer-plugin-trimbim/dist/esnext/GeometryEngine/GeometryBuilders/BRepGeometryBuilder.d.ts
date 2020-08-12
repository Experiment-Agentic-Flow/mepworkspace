import { Geometry, GeometryBuilder, ObjectGeometryContainer } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { HitPoint } from "../HitPoint";
import { Frustum, Plane, Ray, Vector3 } from "../ThreeMath";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import BRep = Trimble.Technology.TrimBim.Fbs.BRep;
import BRepWithUV = Trimble.Technology.TrimBim.Fbs.BRepWithUV;
import BRepWithNormal = Trimble.Technology.TrimBim.Fbs.BRepWithNormal;
import { TrimbimGeometryType } from "../../interfaces";
export declare enum polyType {
    triangle = 3,
    rectangle = 4
}
declare abstract class AbstractBRepGeometryBuilder extends GeometryBuilder {
    abstract geometryType: TrimbimGeometryType;
    readonly producedType = ObjectType.MESH;
    protected abstract getBRep(idx: number): BRep | BRepWithUV | BRepWithNormal;
    abstract prepareModelTypes(): void;
    v0: Vector3;
    v1: Vector3;
    v2: Vector3;
    n1: Vector3;
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
    calculateBufferSizes(brep: BRep | BRepWithUV | BRepWithNormal): Geometry;
    build(brep: BRep | BRepWithUV | BRepWithNormal, bufferGeometry: Geometry): Geometry;
    static computeNormals: (geometry: Geometry) => void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface: (geometryIndex: number, ray: Ray) => HitPoint[];
    pickEdge: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    getVertex: (brep: Fbs.BRep | Fbs.BRepWithUV | Fbs.BRepWithNormal, i: number, out: Vector3) => void;
    insideHole: (point: Vector3, plane: Plane, indices: number[], brep: Fbs.BRep | Fbs.BRepWithUV | Fbs.BRepWithNormal, data: Float32Array) => boolean;
    intersectTriangle: (ray: Ray, a: Vector3, b: Vector3, c: Vector3) => HitPoint;
    createOrthonormalBasis(refAxis: Vector3, axis0: Vector3, axis1: Vector3): void;
    private pointInsidePolygon;
}
export declare class BRepGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: Fbs.GeometryType;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    protected getBRep(idx: number): BRep;
    prepareModelTypes(): void;
}
export declare class BRepWithUVGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: Fbs.GeometryType;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    protected getBRep(idx: number): BRepWithUV;
    prepareModelTypes(): void;
}
export declare class BRepWithNormalsGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: Fbs.GeometryType;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    protected getBRep(idx: number): BRepWithNormal;
    prepareModelTypes(): void;
}
export {};
