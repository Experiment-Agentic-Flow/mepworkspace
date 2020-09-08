import { Geometry, GeometryBuilder, ObjectGeometryContainer } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { HitPoint } from "../HitPoint";
import { Box3, Frustum, Ray, Vector2 } from "../ThreeMath";
import { InstanceManager } from "../InstanceManager";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { LodManager } from "../LodManager";
import { TrimbimGeometryType } from "../../interfaces";
import Fbs = Trimble.Technology.TrimBim.Fbs;
export declare class AlignmentGeometryBuilder extends GeometryBuilder {
    private modelId;
    private instanceManager;
    private _lodManager;
    private grid;
    private horizontSegmentOffsets;
    private grid_size;
    readonly geometryType = TrimbimGeometryType.AlignmentCurve;
    readonly producedType = ObjectType.LINE;
    constructor(modelId: string, geometry: Fbs.ModelGeometry, instanceManager: InstanceManager, _lodManager: LodManager);
    private indexAlignments;
    prepareModelTypes(): void;
    getGeometryContainer(geometryIndex: number, buildIfEmpty?: boolean): ObjectGeometryContainer;
    calculateBufferSizes(alignment: Fbs.AlignmentCurve): Geometry;
    build(alignment: Fbs.AlignmentCurve, buffer: Geometry): Geometry;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickSurface(geometryIndex: number, ray: Ray): HitPoint[];
    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    static buildSpanBoundingBoxes: (alignment: Fbs.AlignmentCurve, spans: Span[]) => Box3[];
    static computeTesselationCount(alignment: Fbs.AlignmentCurve, tolerance: number): number;
    static buildSegments: (alignment: Fbs.AlignmentCurve, tolerance: number, buffer: Geometry) => void;
    static horizontalCurveGetSegmentAt(horCurve: Trimble.Technology.TrimBim.Fbs.HorizontalCurve, index: number): Fbs.HorizontalLineSegment;
    static verticalCurveGetSegmentAt(verCurve: Fbs.VerticalCurve, index: number): Fbs.VerticalLineSegment | Fbs.VerticalCircularArcSegment | Fbs.VerticalParabolicArcSegment;
    static horizontalSegmentGetPointAt: (horizontalSegmentType: Fbs.HorizontalSegmentType, horizontalSegment: any, distance: number, target: Vector2) => void | Vector2;
    static segmentClothoidGetPointAt: (clothoid: Fbs.HorizontalTransitionArcSegment, distance: number, target: Vector2) => void;
    static segmentClothoidSpaceLocation(clothoid: Fbs.HorizontalTransitionArcSegment, distance: number): Vector2;
    static cloCos(t: number): number;
    static cloSin(t: number): number;
    static segmentGetElevationAt(vertSegmentType: Fbs.VerticalSegmentType, verticalSegment: Fbs.VerticalLineSegment | Fbs.VerticalCircularArcSegment | Fbs.VerticalParabolicArcSegment, distance: number): number;
    static getTessellationCountHorizontal(horizontalSegmentType: Fbs.HorizontalSegmentType, lodLevel?: number): number;
    static getTessellationCountVertical(verticalSegmentType: Fbs.VerticalSegmentType, lodLevel?: number): number;
    static buildSpans(alignmentCurve: Fbs.AlignmentCurve, distanceTolerance: number): Span[];
    static buildVerticalBreaks(verticalCurve: Fbs.VerticalCurve, distanceTolerance: number): AlignmentBreak[];
}
export declare class AlignmentBreak {
    constructor(distance: number, isVertical: boolean, hasCurve: boolean, curveIndex: number);
    Distance: number;
    IsVertical: boolean;
    HasCurve: boolean;
    CurveIndex: number;
}
export declare class Span {
    hasHorizontalCurve: boolean;
    hasVerticalCurve: boolean;
    horizontalCurveIndex: number;
    verticalCurveIndex: number;
    startDistance: number;
    horizontalLength: number;
    instanceId: number;
    first: boolean;
    last: boolean;
    constructor(hasHorizontalCurve: boolean, hasVerticalCurve: boolean, horizontalCurveIndex: number, verticalCurveIndex: number, startDistance: number, horizontalLength: number);
}
