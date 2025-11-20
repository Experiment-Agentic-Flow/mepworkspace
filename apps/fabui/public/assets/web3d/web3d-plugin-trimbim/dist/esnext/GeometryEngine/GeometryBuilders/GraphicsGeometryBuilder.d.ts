import { GeometryData, GeometryDataPrototype } from "./GeometryBuilder.js";
import { HitPoint } from "../worker-interfaces.js";
import { Frustum, Ray } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { LineSegmentPickCallback } from "../pick-utils.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
import { GraphicsContainer } from "../../TrimBim_generated/index.js";
export declare class GraphicsGeometryBuilder extends LineGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.GraphicsContainer;
    readonly snapGeometryType = GeometryType.LINE;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
    createGeometryPrototypes(): void;
    createGeometryPrototype(lines: GraphicsContainer): GeometryDataPrototype;
    build(lines: GraphicsContainer, buffer: GeometryData): void;
    private buildArcs;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pickLineWithCallback: (geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback) => void;
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
