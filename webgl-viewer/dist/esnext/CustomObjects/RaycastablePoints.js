import { BufferGeometry, Points, Sphere, Vector3 } from "three";
// This points object is aware of its points size in world space and raycasts them correctly
// PointMaterial.size is used instead of Raycaster.params.Points.threshold
export class RaycastablePoints extends Points {
    constructor(_camera, _container, pointSize, material) {
        super(new BufferGeometry(), material);
        this._camera = _camera;
        this._container = _container;
        this.pointSize = pointSize;
        this.sphere = new Sphere();
        this.intersectPoint = new Vector3();
    }
    raycast(raycaster, intersects) {
        const geometry = this.geometry;
        const matrixWorld = this.matrixWorld;
        // Checking boundingSphere distance to ray
        if (geometry.boundingSphere === null)
            geometry.computeBoundingSphere();
        this.sphere.copy(geometry.boundingSphere);
        this.sphere.applyMatrix4(matrixWorld);
        this.sphere.radius += this._getWorldSize(this.sphere.center.distanceTo(this._camera.position) + this.sphere.radius);
        if (raycaster.ray.intersectsSphere(this.sphere) === false)
            return;
        const position = new Vector3();
        const attributes = this.geometry.attributes;
        const positions = attributes.position.array;
        for (let i = 0, l = positions.length / 3; i < l; i++) {
            position.fromArray(positions, i * 3);
            position.applyMatrix4(matrixWorld);
            this._raycastPoint(position, i, raycaster, intersects);
        }
    }
    _getWorldSize(distance) {
        return this._camera.getViewWorldSize(distance) * this.pointSize / this._container.clientWidth;
    }
    _raycastPoint(point, index, raycaster, intersects) {
        const size = this._getWorldSize(point.distanceTo(this._camera.position));
        const rayPointDistanceSq = raycaster.ray.distanceSqToPoint(point);
        if (rayPointDistanceSq < size * size) {
            raycaster.ray.closestPointToPoint(point, this.intersectPoint);
            const distance = raycaster.ray.origin.distanceTo(this.intersectPoint);
            if (distance < raycaster.near || distance > raycaster.far)
                return;
            intersects.push({
                distance: distance,
                point: this.intersectPoint.clone(),
                index: index,
                face: null,
                object: this,
            });
        }
    }
}
//# sourceMappingURL=RaycastablePoints.js.map