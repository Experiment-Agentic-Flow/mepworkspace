import { Trimble } from "../../TrimBim_generated";
import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { HitPoint } from "../HitPoint";
import { ObjectType, IText } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../interfaces";
import { Frustum, Ray, Vector3 } from "../ThreeMath";
export declare class GridGeometryBuilder extends GeometryBuilder {
    gridLabels: IText[][];
    intersections: Vector3[][];
    readonly geometryType = TrimbimGeometryType.GridLineContainer;
    readonly producedType = ObjectType.GRID;
    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry);
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
    prepareModelTypes(): void;
    build(grid: Fbs.GridLineContainer, buffer: Geometry): Geometry;
    private buildIntersections;
    private buildText;
    calculateBufferSizes(grid: Fbs.GridLineContainer): Geometry;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface(geometryIndex: number, ray: Ray): HitPoint[];
    pickEdge: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
