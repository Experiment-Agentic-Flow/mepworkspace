import { GeometryData } from "./GeometryBuilder.js";
import { Vector3 } from "three";
import { Arc3d, Arc3f, Directrix, GraphicsContainer, GridLineContainer, Line3d, Line3f } from "../../TrimBim_generated/index.js";
export declare class LinePrimitiveBuilder {
    static buildSegments(lines: GraphicsContainer | Directrix, buffer: GeometryData, positionPointer: number): number;
    static buildLine(segment: Line3d | Line3f, buffer: GeometryData, positionPointer: number): number;
    static getTotalArcSectionsCount(lines: GraphicsContainer | Directrix): number;
    static getTotalGridArcSectionsCount(lines: GridLineContainer): number;
    static buildArcs(arc: Arc3d | Arc3f, buffer: GeometryData, positionPointer: number): number;
}
export declare function createCrossSections(arc: Arc3f | Arc3d, arcCrossSectionCount: number): Vector3[];
