import { BoundingBoxManager } from "./BoundingBoxManager";
import { Frustum, Plane, Ray } from "three";
import { Model } from "../TrimBim_generated";
export declare class StaticBoundingBoxManager extends BoundingBoxManager {
    private searchTree;
    constructor(model: Model);
    calculateTransformedBoundingBox(instanceId: number): void;
    QueryRay(ray: Ray, clipPlanes: Plane[]): number[];
    QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly?: boolean): number[];
}
