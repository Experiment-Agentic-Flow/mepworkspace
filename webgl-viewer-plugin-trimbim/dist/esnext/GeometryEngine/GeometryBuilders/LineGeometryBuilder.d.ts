import { GeometryBuilder } from "./GeometryBuilder";
import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "three";
import { LineSegmentPickCallback } from "../pick-utils";
export declare abstract class LineGeometryBuilder extends GeometryBuilder {
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum, rayPoint?: boolean) => HitPoint[];
    abstract pickLineWithCallback(geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback): void;
}
