import { GeometryDefinition } from "../TrimBim_generated/index.js";
import { Frustum, Ray } from "three";
import { HitPoint } from "./worker-interfaces.js";
import { QueryManager } from "./QueryManager.js";
import { BRepGeometryBuilder, BRepWithNormalsGeometryBuilder, BRepWithUVGeometryBuilder } from "./GeometryBuilders/BRepGeometryBuilder.js";
import { GeometryBuilder } from "./GeometryBuilders/GeometryBuilder.js";
/**
 * This class implements a hacky broken logic for detecting central lines of breps with profiles
 * because we dont have enough information inside trimbim, we try to guess instead
 */
export declare class CenterPickHelper {
    private queryManager;
    static readonly CENTER_LINE_SNAPPING_PROFILES: string[];
    static readonly CENTER_LINE_SNAPPING_PROFILE_TYPE_NUMBER: number[];
    private brepCentralLinePickableCache;
    constructor(queryManager: QueryManager);
    isBrepCentralLinePickable(gb: BRepGeometryBuilder | BRepWithNormalsGeometryBuilder | BRepWithUVGeometryBuilder, queryManager: QueryManager, entityId: number, geometryIndex: number): boolean;
    pickCentralLine(gb: GeometryBuilder, definition: GeometryDefinition, ray: Ray, frustum: Frustum, entityId: number, points: HitPoint[]): void;
    private pickBrepCentralLine;
    pickCenterPoint(gb: GeometryBuilder, geometryIndex: number, ray: Ray, frustum: Frustum, points: HitPoint[]): void;
}
