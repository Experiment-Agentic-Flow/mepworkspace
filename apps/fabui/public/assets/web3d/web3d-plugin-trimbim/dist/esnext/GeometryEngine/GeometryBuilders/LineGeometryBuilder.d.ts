import { GeometryBuilder } from "./GeometryBuilder.js";
import { HitPoint } from "../worker-interfaces.js";
import { Frustum, Ray } from "three";
import { LineSegmentPickCallback } from "../pick-utils.js";
export declare abstract class LineGeometryBuilder extends GeometryBuilder {
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    abstract pickLineWithCallback(geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback): void;
}
