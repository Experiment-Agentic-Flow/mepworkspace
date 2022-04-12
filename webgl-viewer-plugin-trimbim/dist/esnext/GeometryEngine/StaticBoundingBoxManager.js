import { BoundingBoxManager } from "./BoundingBoxManager";
import { AxisAlignedBox3Tree } from "./AxisAlignedBox3Tree";
export class StaticBoundingBoxManager extends BoundingBoxManager {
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
}
//# sourceMappingURL=StaticBoundingBoxManager.js.map