import { Trimble } from "../TrimBim_generated";
import { Hit, HitPoint } from "./HitPoint";
import { Vector3, Ray } from "./ThreeMath";
export declare function get3DArcSectionsCount(arc: Trimble.Technology.TrimBim.Fbs.Arc3f): number;
export declare function get2DArcSectionsCount(arc: Trimble.Technology.TrimBim.Fbs.Arc3f): number;
export declare const forEachSegment: (lines: Trimble.Technology.TrimBim.Fbs.Directrix | Trimble.Technology.TrimBim.Fbs.GraphicsContainer, f: (start: Vector3, end: Vector3) => void) => void;
export declare const forEachArc: (directrix: Trimble.Technology.TrimBim.Fbs.Directrix | Trimble.Technology.TrimBim.Fbs.GraphicsContainer, f: (arcStart: Vector3, arcMids: Vector3[], arcEnd: Vector3) => void, getArcSectionsCount: (arc: Trimble.Technology.TrimBim.Fbs.Arc3f) => number) => void;
export declare const forEachPolyline: (directrix: Trimble.Technology.TrimBim.Fbs.Directrix, f: (polyPoint: Vector3, nextPolyPoint: Vector3) => void) => void;
export declare const pickOnSegment: (lines: Trimble.Technology.TrimBim.Fbs.Directrix | Trimble.Technology.TrimBim.Fbs.GraphicsContainer, ray: Ray, precision?: number) => Hit[];
export declare const pickOnArc: (directrix: Trimble.Technology.TrimBim.Fbs.Directrix | Trimble.Technology.TrimBim.Fbs.GraphicsContainer, ray: Ray, precision: number, getArcSectionsCount: (arc: Trimble.Technology.TrimBim.Fbs.Arc3f) => number) => Hit[];
export declare const pickOnPolyline: (directrix: Trimble.Technology.TrimBim.Fbs.Directrix, ray: Ray, precision?: number) => Hit[];
export declare const pickOnLineString: (lineStringVertices: Float32Array, ray: Ray) => HitPoint[];
export declare const intersectLine: (intersections: HitPoint[], start: Vector3, end: Vector3, ray: Ray, precision: number) => number;
/**
 * Intersects the given ray with a cylinder with its axis from start to end, with the given radius.
 */
export declare const intersectCylinder: (start: Vector3, end: Vector3, ray: Ray, radius: number) => HitPoint[];
