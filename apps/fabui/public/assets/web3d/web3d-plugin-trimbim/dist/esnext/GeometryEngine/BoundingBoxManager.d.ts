import { Box3, Frustum, Plane, Ray } from "three";
import { Model } from "../TrimBim_generated/index.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
export declare class BoundingBoxManager {
    modelBoundingBox: Box3;
    private geometry;
    private entities;
    private instanceTransformedBoxes;
    private instanceSizes;
    private box;
    private instance;
    private definition;
    private vector3;
    private transform;
    private entityToInstance;
    constructor(model: Model);
    private analyzeInstances;
    private calculateBoxes;
    getEntityInstanceIds(entityId: number): number[];
    calculateTransformedBoundingBox(instanceId: number): void;
    private setTransformedBoundingBox;
    getTransformedBoundingBox(instanceId: number): Box3;
    /**
     * Returns the size (diagonal) of an instance's local bounding box, which is an estimate for
     * the size of the instance.
     * @param instanceId The instance ID
     */
    getSize(instanceId: number): number;
    QueryRay(ray: Ray, clipPlanes: Plane[]): number[];
    QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly?: boolean): number[];
    QueryCapsule(capsule: Capsule, minBoxSize?: number): number[];
    private Query;
    get length(): number;
}
