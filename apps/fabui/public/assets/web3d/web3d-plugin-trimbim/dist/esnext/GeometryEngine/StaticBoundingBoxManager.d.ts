import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { Frustum, Plane, Ray } from "three";
import { Model } from "../TrimBim_generated/index.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
export declare class StaticBoundingBoxManager extends BoundingBoxManager {
    private searchTree;
    constructor(model: Model);
    calculateTransformedBoundingBox(instanceId: number): void;
    QueryRay(ray: Ray, clipPlanes: Plane[]): number[];
    QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly?: boolean): number[];
    QueryCapsule(capsule: Capsule, minBoxSize?: number): number[];
}
