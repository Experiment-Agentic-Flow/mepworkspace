import { GeometryData, GeometryDataPrototype } from "./GeometryBuilder.js";
import { HitPoint } from "../worker-interfaces.js";
import { Frustum, Ray, Vector2 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { LineSegmentPickCallback } from "../pick-utils.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
import { AlignmentCurve, HorizontalCircularArcSegment, HorizontalClothoidalArcSegment, HorizontalCurve, HorizontalLineSegment, HorizontalSegmentType, HorizontalTransitionArcSegment, VerticalCircularArcSegment, VerticalCurve, VerticalLineSegment, VerticalParabolicArcSegment, VerticalSegmentType } from "../../TrimBim_generated/index.js";
export declare class AlignmentGeometryBuilder extends LineGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.AlignmentCurve;
    readonly snapGeometryType = GeometryType.LINE;
    createGeometryPrototypes(): void;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
    createGeometryPrototype(alignment: AlignmentCurve): GeometryDataPrototype;
    build(alignment: AlignmentCurve, buffer: GeometryData): void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pickLineWithCallback(geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback): void;
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    static computeTesselationCount(alignment: AlignmentCurve, tolerance: number): number;
    static buildSegments: (alignment: AlignmentCurve, tolerance: number, buffer: GeometryData) => void;
    static horizontalCurveGetSegmentAt(horCurve: HorizontalCurve, index: number): HorizontalLineSegment | HorizontalCircularArcSegment | HorizontalClothoidalArcSegment | HorizontalTransitionArcSegment;
    static verticalCurveGetSegmentAt(verCurve: VerticalCurve, index: number): VerticalLineSegment | VerticalCircularArcSegment | VerticalParabolicArcSegment;
    static horizontalSegmentGetPointAt: (horizontalSegmentType: HorizontalSegmentType, horizontalSegment: any, distance: number, target: Vector2) => void | Vector2;
    static segmentClothoidGetPointAt: (clothoid: HorizontalTransitionArcSegment, distance: number, isCcw: boolean, target: Vector2) => void;
    static segmentClothoidSpaceLocation(clothoid: HorizontalTransitionArcSegment, distance: number): Vector2;
    static cloCos(t: number): number;
    static cloSin(t: number): number;
    static segmentGetElevationAt(vertSegmentType: VerticalSegmentType, verticalSegment: VerticalLineSegment | VerticalCircularArcSegment | VerticalParabolicArcSegment, distance: number): number;
    static getTessellationCountHorizontal(horizontalSegmentType: HorizontalSegmentType, lodLevel?: number): number;
    static getTessellationCountVertical(verticalSegmentType: VerticalSegmentType, lodLevel?: number): number;
    static buildSpans(alignmentCurve: AlignmentCurve, distanceTolerance: number): Span[];
    static buildVerticalBreaks(verticalCurve: VerticalCurve, distanceTolerance: number): AlignmentBreak[];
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
