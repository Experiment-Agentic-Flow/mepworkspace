import * as flatbuffers from "flatbuffers";
import * as Fbs from "../../TrimBim_generated/index.js";
import { GeometryDefinition } from "./GeneratorTypes.js";
import { Box3, Vector2 } from "three";
export interface HorizontalLineSegment {
    startTag: string;
    endTag: string;
    startPoint: Vector2;
    startDirection: number;
    segmentLength: number;
}
export interface HorizontalCircularArcSegment {
    startTag: string;
    endTag: string;
    startPoint: Vector2;
    startDirection: number;
    segmentLength: number;
    radius: number;
    isCCW: boolean;
}
export interface HorizontalClothoidalArcSegment {
    startTag: string;
    endTag: string;
    startPoint: Vector2;
    startDirection: number;
    segmentLength: number;
    startRadius: number;
    clothoidConstant: number;
    isCCW: boolean;
    isEntry: boolean;
}
export interface HorizontalTransitionArcSegment {
    startTag: string;
    endTag: string;
    startPoint: Vector2;
    startDirection: number;
    segmentLength: number;
    startRadius: number;
    endRadius: number;
    isStartRadiusCCW: boolean;
    isEndRadiusCCW: boolean;
    type: Fbs.HorizontalTransitionCurveType;
}
export interface VerticalLineSegment {
    startTag: string;
    endTag: string;
    startDistAlong: number;
    horizontalLength: number;
    startHeight: number;
    startGradient: number;
}
export interface VerticalCircularArcSegment {
    startTag: string;
    endTag: string;
    startDistAlong: number;
    horizontalLength: number;
    startHeight: number;
    startGradient: number;
    radius: number;
    isConvex: boolean;
}
export interface VerticalParabolicArcSegment {
    startTag: string;
    endTag: string;
    startDistAlong: number;
    horizontalLength: number;
    startHeight: number;
    startGradient: number;
    parabolaConstant: number;
    isConvex: boolean;
}
export interface HorizontalCurve {
    startAlongDistance: number;
    segmentTypes: Fbs.HorizontalSegmentType[];
    lineSegments: HorizontalLineSegment[];
    circularArcSegments: HorizontalCircularArcSegment[];
    clothoidalArcSegments: HorizontalClothoidalArcSegment[];
    transitionArcSegments: HorizontalTransitionArcSegment[];
}
export interface VerticalCurve {
    segmentTypes: Fbs.VerticalSegmentType[];
    lineSegments: VerticalLineSegment[];
    circularArcSegments: VerticalCircularArcSegment[];
    parabolicArcSegments: VerticalParabolicArcSegment[];
}
export declare class AlignmentCurve extends GeometryDefinition {
    horizontalCurve: HorizontalCurve;
    verticalCurve: VerticalCurve;
    name: string;
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    private getHorizontalLineSegmentPointAt;
    private getHorizontalCircularArcSegmentPointAt;
    private calculateHorizontalCircularArcSegmentBoundingBox;
    private calculateHorizontalLineSegmentBoundingBox;
    private calculateHorizontalTransientCurveSegmentBoundingBox;
    private mergeBox2;
    private calculateHorizontalCurveBoundingBox;
    private calculateVerticalLineSegmentHeightRange;
    private calculateVerticalCircularArcSegmentHeightRange;
    private calculateVerticalHeightRange;
    generate(b: flatbuffers.Builder): flatbuffers.Offset;
    private generateHorizontalCurve;
    private generateVerticalCurve;
}
