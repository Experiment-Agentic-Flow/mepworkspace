import { Trimble } from "../../TrimBim_generated";
import { Geometry } from "./GeometryBuilder";
import Fbs = Trimble.Technology.TrimBim.Fbs;
export declare class LinePrimitiveBuilder {
    static buildSegments(lines: Fbs.GraphicsContainer | Fbs.Directrix, buffer: Geometry): Geometry;
    static buildLine(segment: Fbs.Line3d | Fbs.Line3f, buffer: Geometry): void;
    static getTotalArcSectionsCount(lines: Fbs.GraphicsContainer | Fbs.Directrix): number;
    static buildArcs(lines: Fbs.GraphicsContainer | Fbs.Directrix, buffer: Geometry): Geometry;
}
