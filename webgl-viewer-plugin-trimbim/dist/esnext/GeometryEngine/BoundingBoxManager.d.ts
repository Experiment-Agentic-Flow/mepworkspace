import { Box3, Frustum, Plane, Ray } from "three";
import { Model } from "../TrimBim_generated";
export declare class BoundingBoxManager {
    modelBoundingBox: Box3;
    private geometry;
    private entities;
    private instanceTransformedBoxes;
    private instanceSizes;
    private instanceWidths;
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
    /**
     * Returns the width of an instance's local bounding box.
     * The width here is defined as the second largest dimension of the box.
     * @param instanceId The instance ID
     */
    getWidth(instanceId: number): number;
    QueryRay(ray: Ray, clipPlanes: Plane[]): number[];
    QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly?: boolean): number[];
    private Query;
    get length(): number;
}
