import { GeometryBuilder, GeometryData, GeometryDataPrototype } from "./GeometryBuilder";
import { HitPoint } from "../HitPoint";
import { Frustum, Plane, Ray, Vector3 } from "three";
import { TrimbimGeometryType } from "../../common";
import { GeometryType } from "@technology/webgl-viewer/dist/esnext/common";
import { BRep, BRepWithNormal, BRepWithUV } from "../../TrimBim_generated";
declare abstract class AbstractBRepGeometryBuilder extends GeometryBuilder {
    abstract geometryType: TrimbimGeometryType;
    readonly snapGeometryType = GeometryType.MESH;
    protected abstract getBRep(idx: number): BRep | BRepWithUV | BRepWithNormal;
    abstract createGeometryPrototypes(): void;
    private v0;
    private v1;
    private v2;
    private n1;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData | GeometryData[];
    createGeometryPrototype: (brep: BRep | BRepWithUV | BRepWithNormal) => GeometryDataPrototype | GeometryDataPrototype[];
    private getVertexDataSize;
    private getBrepData;
    build: (brep: BRep | BRepWithUV | BRepWithNormal, bufferGeometries: GeometryData | GeometryData[]) => void;
    private buildHoles;
    static computeNormals: (geometry: GeometryData) => void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace: (geometryIndex: number, ray: Ray) => HitPoint[];
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    getVertex: (brep: BRep | BRepWithUV | BRepWithNormal, i: number, out: Vector3) => void;
    insideHole: (point: Vector3, plane: Plane, indices: number[], brep: BRep | BRepWithUV | BRepWithNormal, data: Float32Array) => boolean;
    intersectTriangle: (ray: Ray, a: Vector3, b: Vector3, c: Vector3) => HitPoint;
    createOrthonormalBasis(refAxis: Vector3, axis0: Vector3, axis1: Vector3): void;
    private pointInsidePolygon;
}
export declare class BRepGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: TrimbimGeometryType;
    protected getBRep: (idx: number) => BRep;
    createGeometryPrototypes(): void;
}
export declare class BRepWithUVGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: TrimbimGeometryType;
    protected getBRep: (idx: number) => BRepWithUV;
    createGeometryPrototypes(): void;
}
export declare class BRepWithNormalsGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType: TrimbimGeometryType;
    protected getBRep: (idx: number) => BRepWithNormal;
    createGeometryPrototypes(): void;
}
export {};
