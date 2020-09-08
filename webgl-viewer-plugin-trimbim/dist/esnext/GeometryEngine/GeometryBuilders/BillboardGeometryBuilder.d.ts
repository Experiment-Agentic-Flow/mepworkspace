import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import { HitPoint } from "../HitPoint";
import { Trimble } from "../../TrimBim_generated";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../interfaces";
import { Frustum, Ray } from "../ThreeMath";
import Fbs = Trimble.Technology.TrimBim.Fbs;
declare abstract class BillboardGeometryBuilder extends GeometryBuilder {
    abstract readonly geometryType: TrimbimGeometryType;
    producedType: ObjectType.POINT | ObjectType.ATTENUATED_POINT;
    abstract build(point: Fbs.TexturedBillboard | Fbs.BillboardText, bufferGeometry: Geometry): Geometry;
    abstract calculateBufferSizes(mesh: any): Geometry;
    abstract getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean): ObjectGeometryContainer;
    prepareModelTypes(): void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface(geometryIndex: number, ray: Ray): HitPoint[];
    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
export declare class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedBillboard;
    build(point: Fbs.TexturedBillboard, bufferGeometry: Geometry): Geometry;
    calculateBufferSizes(mesh: any): Geometry;
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
}
export declare class BillboardTextGeometryBuilder extends BillboardGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.BillboardText;
    build(point: Fbs.BillboardText, bufferGeometry: Geometry): Geometry;
    calculateBufferSizes(mesh: any): Geometry;
    getGeometryContainer: (geometryIndex: number, buildIfEmpty?: boolean) => ObjectGeometryContainer;
}
export {};
