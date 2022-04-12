import {BoundingBoxManager} from "./BoundingBoxManager";
import {AxisAlignedBox3Tree} from "./AxisAlignedBox3Tree";
import {Frustum, Plane, Ray} from "three";
import {Model} from "../TrimBim_generated";

export class StaticBoundingBoxManager extends BoundingBoxManager {
    private searchTree: AxisAlignedBox3Tree;

    constructor(model: Model) {
        super(model);
        this.searchTree = new AxisAlignedBox3Tree(this);
    }

    override calculateTransformedBoundingBox(instanceId: number): void {
        if (this.searchTree) throw new Error("Unable to recalculate bounding box when tree has already been built");
        super.calculateTransformedBoundingBox(instanceId);
    }

    override QueryRay(ray: Ray, clipPlanes: Plane[]): number[] {
        return this.searchTree.QueryRay(ray, clipPlanes);
    }

    override QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly: boolean = false): number[] {
        return this.searchTree.QueryFrustum(frustum, clipPlanes, containedOnly);
    }
}
