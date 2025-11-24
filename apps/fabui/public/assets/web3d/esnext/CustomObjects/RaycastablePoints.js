import { BufferGeometry, Points, Sphere, Vector3 } from "three";
// This points object is aware of its points size in world space and raycasts them correctly
// pointSize is used instead of Raycaster.params.Points.threshold.
// This object is mainly used for points with fixed size once created, for example icons.
// For points with dynamic sizes, please refer to RaycastablePointCloudsPoints
export class RaycastablePoints extends Points {
    _camera;
    _container;
    pointSize;
    sphere = new Sphere();
    point = new Vector3();
    constructor(_camera, _container, pointSize, material) {
        super(new BufferGeometry(), material);
        this._camera = _camera;
        this._container = _container;
        this.pointSize = pointSize;
    }
    raycast(raycaster, intersects) {
        const geometry = this.geometry;
        const matrixWorld = this.matrixWorld;
        // Checking boundingSphere distance to ray
        if (geometry.boundingSphere === null)
            geometry.computeBoundingSphere();
        this.sphere.copy(geometry.boundingSphere);
        this.sphere.applyMatrix4(matrixWorld);
        this.sphere.radius += this._getSnapWorldRadius(this.sphere.center.distanceTo(raycaster.ray.origin), raycaster.snapDistance);
        if (raycaster.ray.intersectsSphere(this.sphere) === false)
            return;
        const posAttribute = this.geometry.attributes.position;
        for (let i = 0, l = posAttribute.count; i < l; i++) {
            this.point.fromArray(posAttribute.array, i * 3).applyMatrix4(matrixWorld);
            this._raycastPoint(this.point, i, raycaster, intersects);
        }
    }
    _getSnapWorldRadius(cameraDistance, snapDistance) {
        return this._camera.getViewWorldSize(cameraDistance) * (this.pointSize + (snapDistance || 0)) / this._container.clientWidth;
    }
    _raycastPoint(point, index, raycaster, intersects) {
        const cameraDistance = point.distanceTo(raycaster.ray.origin);
        const snapRadius = this._getSnapWorldRadius(cameraDistance, raycaster.snapDistance);
        const rayPointDistanceSq = raycaster.ray.distanceSqToPoint(point);
        if (rayPointDistanceSq < snapRadius * snapRadius) {
            intersects.push({
                distance: cameraDistance,
                distanceToRay: Math.sqrt(rayPointDistanceSq),
                point: point.clone(),
                index: index,
                face: null,
                object: this,
            });
        }
    }
}
//# sourceMappingURL=RaycastablePoints.js.map