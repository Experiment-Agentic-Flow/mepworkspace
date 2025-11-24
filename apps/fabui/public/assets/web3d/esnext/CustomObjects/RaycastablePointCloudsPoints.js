import { RaycastablePoints } from "./RaycastablePoints.js";
// This points object is intended to be used for points with dynamic sizes,
// for example point clouds points, of which you can adjust the size as you want
export class RaycastablePointCloudsPoints extends RaycastablePoints {
    constructor(_camera, _container, material) {
        super(_camera, _container, material.size, material);
    }
    _getSnapWorldRadius(cameraDistance, snapDistance) {
        this.pointSize = this.material.size;
        return super._getSnapWorldRadius(cameraDistance, snapDistance);
    }
    _raycastPoint(point, index, raycaster, intersects) {
        // Use frustum instead of snapDistance and don't take point size into account, this performs better with large amount of points
        if (raycaster.frustum.containsPoint(point)) {
            intersects.push({
                distance: point.distanceTo(raycaster.ray.origin),
                distanceToRay: raycaster.ray.distanceToPoint(point),
                point: point.clone(),
                index: index,
                face: null,
                object: this,
            });
        }
    }
}
//# sourceMappingURL=RaycastablePointCloudsPoints.js.map