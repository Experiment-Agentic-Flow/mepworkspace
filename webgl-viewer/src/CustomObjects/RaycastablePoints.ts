import {
    BufferGeometry,
    Intersection, Material,
    Points,
    Raycaster,
    Sphere,
    Vector3
} from "three";
import { CameraSubject } from "../Viewer/CameraSubject";

// This points object is aware of its points size in world space and raycasts them correctly
// PointMaterial.size is used instead of Raycaster.params.Points.threshold
export class RaycastablePoints extends Points {

    geometry: BufferGeometry;

    private sphere = new Sphere();
    private intersectPoint = new Vector3();

    constructor(protected _camera: CameraSubject, protected _container: HTMLElement, public pointSize?: number, material?: Material) {
        super(new BufferGeometry(), material);
    }

    public raycast(raycaster: Raycaster, intersects: Intersection[]): void {
        const geometry = this.geometry;
        const matrixWorld = this.matrixWorld;

        // Checking boundingSphere distance to ray
        if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
        this.sphere.copy(geometry.boundingSphere);
        this.sphere.applyMatrix4(matrixWorld);
        this.sphere.radius += this._getWorldSize(this.sphere.center.distanceTo(this._camera.position) + this.sphere.radius);
        if (raycaster.ray.intersectsSphere(this.sphere) === false) return;

        const position = new Vector3();
        const attributes = this.geometry.attributes;
        const positions = attributes.position.array as number[];
        for ( let i = 0, l = positions.length / 3; i < l; i ++ ) {
            position.fromArray(positions, i * 3);
            position.applyMatrix4(matrixWorld);
            this._raycastPoint(position, i, raycaster, intersects);
        }
    }

    private _getWorldSize(distance: number): number {
        return this._camera.getViewWorldSize(distance) * this.pointSize / this._container.clientWidth;
    }

    private _raycastPoint(point: Vector3, index: number, raycaster: Raycaster, intersects: Intersection[]): void {
        const size = this._getWorldSize(point.distanceTo(this._camera.position));

        const rayPointDistanceSq = raycaster.ray.distanceSqToPoint(point);
        if (rayPointDistanceSq < size * size) {
            raycaster.ray.closestPointToPoint(point, this.intersectPoint);
            const distance = raycaster.ray.origin.distanceTo(this.intersectPoint);

            if (distance < raycaster.near || distance > raycaster.far) return;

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
