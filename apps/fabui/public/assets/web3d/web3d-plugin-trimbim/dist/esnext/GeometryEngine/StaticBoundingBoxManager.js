import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { AxisAlignedBox3Tree } from "./AxisAlignedBox3Tree.js";
export class StaticBoundingBoxManager extends BoundingBoxManager {
    searchTree;
    constructor(model) {
        super(model);
        this.searchTree = new AxisAlignedBox3Tree(this);
    }
    calculateTransformedBoundingBox(instanceId) {
        if (this.searchTree)
            throw new Error("Unable to recalculate bounding box when tree has already been built");
        super.calculateTransformedBoundingBox(instanceId);
    }
    QueryRay(ray, clipPlanes) {
        return this.searchTree.QueryRay(ray, clipPlanes);
    }
    QueryFrustum(frustum, clipPlanes, containedOnly = false) {
        return this.searchTree.QueryFrustum(frustum, clipPlanes, containedOnly);
    }
    QueryCapsule(capsule, minBoxSize = 0) {
        return this.searchTree.QueryCapsule(capsule, minBoxSize);
    }
}
//# sourceMappingURL=StaticBoundingBoxManager.js.map