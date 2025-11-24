import { HitPoint } from "./worker-interfaces.js";
import { Vector3, Ray, Quaternion } from "three";
import { Arc3d, Arc3f, Directrix, GraphicsContainer } from "../TrimBim_generated/index.js";
export declare function get3DArcSectionsCount(arc: Arc3f): number;
export declare function get2DArcSectionsCount(arc: Arc3f | Arc3d): number;
export declare const forEachSegment: (lines: GraphicsContainer | Directrix, f: (start: Vector3, end: Vector3) => void) => void;
export declare const forEachArc: (directrix: Directrix | GraphicsContainer, f: (arcStart: Vector3, arcMids: Vector3[], arcEnd: Vector3) => void, getArcSectionsCount: (arc: Arc3f) => number) => void;
export declare const forEachPolyline: (directrix: Directrix, f: (polyPoint: Vector3, nextPolyPoint: Vector3) => void) => void;
export type LineSegmentPickCallback = (pointOnRay: Vector3, pointOnSegment: Vector3, start: Vector3, end: Vector3, rayDistanceSq: number) => void;
export declare function pickOnSegment(lines: GraphicsContainer | Directrix, ray: Ray, callback: LineSegmentPickCallback): void;
export declare function pickOnArc(directrix: Directrix | GraphicsContainer, ray: Ray, getArcSectionsCount: (arc: Arc3f) => number, callback: LineSegmentPickCallback): void;
export declare function pickOnPolyline(directrix: Directrix, ray: Ray, callback: LineSegmentPickCallback): void;
export declare function pickOnLineGeometry(lineGeometry: Float32Array | Float64Array, ray: Ray, callback: LineSegmentPickCallback): void;
export declare const forEachLineString: (lineStringVertices: Float32Array | Float64Array, f: (start: Vector3, end: Vector3) => void) => void;
export declare const pickLineSegment: (start: Vector3, end: Vector3, ray: Ray, callback: LineSegmentPickCallback) => void;
/**
 * Intersects the given ray with a cylinder with its axis from start to end, with the given radius.
 */
export declare const intersectCylinder: (start: Vector3, end: Vector3, ray: Ray, radius: number) => HitPoint[];
export declare const intersectCrossSection: (point: Vector3, quaternion: Quaternion, ray: Ray, radius: number) => HitPoint;
