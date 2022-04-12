import { GeometryData, GeometryDataPrototype } from "./GeometryBuilder";
import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "three";
import { TrimbimGeometryType } from "../../common";
import { LineSegmentPickCallback } from "../pick-utils";
import { GeometryType } from "@technology/webgl-viewer/dist/esnext/common";
import { LineGeometryBuilder } from "./LineGeometryBuilder";
import { GraphicsContainer } from "../../TrimBim_generated";
export declare class GraphicsGeometryBuilder extends LineGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.GraphicsContainer;
    readonly snapGeometryType = GeometryType.LINE;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
    createGeometryPrototypes(): void;
    createGeometryPrototype(lines: GraphicsContainer): GeometryDataPrototype;
    build(lines: GraphicsContainer, buffer: GeometryData): void;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pickLineWithCallback: (geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback) => void;
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
