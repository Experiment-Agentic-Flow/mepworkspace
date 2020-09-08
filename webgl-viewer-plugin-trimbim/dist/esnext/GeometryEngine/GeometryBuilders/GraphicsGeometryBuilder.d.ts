import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "../ThreeMath";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../interfaces";
export declare class GraphicsGeometryBuilder extends GeometryBuilder {
    readonly geometryType = TrimbimGeometryType.GraphicsContainer;
    readonly producedType = ObjectType.LINE;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
    prepareModelTypes(): void;
    calculateBufferSizes(lines: Fbs.GraphicsContainer): Geometry;
    build(lines: Fbs.GraphicsContainer, buffer: Geometry): Geometry;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface(geometryIndex: number, ray: Ray): HitPoint[];
    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
