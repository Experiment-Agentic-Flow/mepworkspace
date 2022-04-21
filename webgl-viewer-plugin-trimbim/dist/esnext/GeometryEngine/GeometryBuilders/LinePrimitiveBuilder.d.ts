import { GeometryData } from "./GeometryBuilder";
import { Vector3 } from "three";
import { Arc3f, Directrix, GraphicsContainer, Line3d, Line3f } from "../../TrimBim_generated";
export declare class LinePrimitiveBuilder {
    static buildSegments(lines: GraphicsContainer | Directrix, buffer: GeometryData, positionPointer: number): number;
    static buildLine(segment: Line3d | Line3f, buffer: GeometryData, positionPointer: number): number;
    static getTotalArcSectionsCount(lines: GraphicsContainer | Directrix): number;
    static buildArcs(lines: GraphicsContainer | Directrix, buffer: GeometryData, positionPointer: number): number;
}
export declare function createCrossSections(arc: Arc3f, arcCrossSectionCount: number): Vector3[];
