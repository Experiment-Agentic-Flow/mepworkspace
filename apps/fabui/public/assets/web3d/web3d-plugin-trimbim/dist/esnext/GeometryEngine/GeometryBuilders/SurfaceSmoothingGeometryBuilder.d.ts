import { GeometryBuilder } from "./GeometryBuilder.js";
import { TrimbimSettings } from "../../public-interfaces.js";
export declare abstract class SurfaceSmoothingGeometryBuilder extends GeometryBuilder {
    trimbimSettings: TrimbimSettings;
    protected surfaceSmoothAngle: number;
}
