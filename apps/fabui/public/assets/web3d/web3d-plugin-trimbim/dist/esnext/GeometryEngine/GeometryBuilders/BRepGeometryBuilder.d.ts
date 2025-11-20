import { ClipplaneSectionPickableGeometryBuilder, GeometryData, GeometryDataPrototype, LineLODType } from "./GeometryBuilder.js";
import { HitPoint } from "../worker-interfaces.js";
import { Frustum, Plane, Ray, Vector3 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
import { BRep, BRepWithNormal, BRepWithUV, OuterWire } from "../../TrimBim_generated/index.js";
import { CenterPickableGeometryBuilder } from "./CenterPickableGeometryBuilder.js";
declare abstract class AbstractBRepGeometryBuilder extends CenterPickableGeometryBuilder implements ClipplaneSectionPickableGeometryBuilder {
    abstract geometryType: TrimbimGeometryType;
    readonly snapGeometryType = GeometryType.MESH;
    readonly lineLODType: LineLODType;
    maxVertexLength: number;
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
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickCenterPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    private getFaceCenter;
    isTubeLikeShape: (geometryIndex: number) => boolean;
    pickFace: (geometryIndex: number, ray: Ray) => HitPoint[];
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickClipPlaneSectionLine: (geometryIndex: number, ray: Ray, frustum: Frustum, clipPlanes: Plane[]) => HitPoint[];
    pickClipPlaneSectionPoint: (geometryIndex: number, frustum: Frustum, clipPlanes: Plane[]) => HitPoint[];
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    intersectCapsule(geometryIndex: number, capsule: Capsule, intersection: {
        normal: Vector3;
        depth: number;
    }): boolean;
    getOuterWireNormals: (brep: BRep | BRepWithUV | BRepWithNormal, outputs: number[]) => void;
    calculateWireNormal: (brep: BRep | BRepWithUV | BRepWithNormal, outerWire: OuterWire) => Vector3;
    getWiresForVertices: (brep: BRep | BRepWithUV | BRepWithNormal) => Map<number, number[]>;
    getVertexAveragedNormals: (vertexIndices: Uint16Array, outerWireIndex: number, wireNormals: number[], wiresForVertices: Map<number, number[]>) => Int16Array;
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
