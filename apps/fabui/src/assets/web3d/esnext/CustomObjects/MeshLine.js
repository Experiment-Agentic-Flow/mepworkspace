import { Vector3, Matrix4, Ray, LineSegments, Frustum, Box3, Mesh, } from "three";
import { Web3DLineMaterial } from "../Rendering/Web3DLineMaterial.js";
import { iterate } from "../Helpers/common-utils.js";
export class MeshLine extends Mesh {
    _inverseMatrix = new Matrix4();
    _ray = new Ray();
    _frustum = new Frustum();
    _box = new Box3();
    vStart = new Vector3();
    vEnd = new Vector3();
    interPoint = new Vector3();
    segmentPoint = new Vector3();
    constructor(geometry, material) {
        super(geometry, material);
        this.material = material;
        this.onBeforeRender = (renderer) => {
            iterate(this.material, m => {
                if (m.resolution)
                    renderer.getSize(m.resolution);
                if (geometry && geometry.hasVisibilityMask && (m instanceof Web3DLineMaterial))
                    m.hasVisibilityAttribute = true;
            });
        };
    }
    update(vectors) {
        this.geometry.setLinePoints(vectors);
        if (this.material.dashed)
            this.computeLineDistances();
        if (this.material.dashed && this.material.dashWorldUnits)
            this.computeLineDistances();
        if (this.geometry.boundingBox)
            this.geometry.computeBoundingBox();
        if (this.geometry.boundingSphere)
            this.geometry.computeBoundingSphere();
    }
    computeLineDistances() {
        this.geometry.computeLineDistances();
    }
    raycast(caster, intersects) {
        if (!this.geometry.boundingBox)
            return;
        const geometry = this.geometry;
        if (!geometry.attributes.instanceEnd)
            return;
        const matrixWorld = this.matrixWorld;
        this._box.copy(geometry.boundingBox);
        this._box.applyMatrix4(matrixWorld);
        if (!caster.frustum.intersectsBox(this._box))
            return;
        this._inverseMatrix.copy(matrixWorld).invert();
        this._ray.copy(caster.ray).applyMatrix4(this._inverseMatrix);
        this._frustum.copy(caster.frustum);
        for (const plane of this._frustum.planes)
            plane.applyMatrix4(this._inverseMatrix);
        const step = (this && this instanceof LineSegments) ? 2 : 1;
        const positions = geometry.attributes.instanceEnd.data.array;
        for (let i = 0, l = positions.length / 3 - 1; i < l; i += step) {
            this.vStart.fromArray(positions, 3 * i);
            this.vEnd.fromArray(positions, 3 * i + 3);
            if (!this.intersect(this._ray, this._frustum, this.vStart, this.vEnd, this.interPoint))
                continue;
            this.interPoint.applyMatrix4(this.matrixWorld);
            const distance = caster.ray.origin.distanceTo(this.interPoint);
            if (distance < caster.near || distance > caster.far)
                continue;
            this.segmentPoint.applyMatrix4(this.matrixWorld);
            intersects.push({
                distance: distance,
                point: this.segmentPoint.clone(),
                index: i,
                object: this
            });
        }
    }
    intersect(ray, frustum, lineStart, lineEnd, target) {
        ray.distanceSqToSegment(lineStart, lineEnd, target, this.segmentPoint);
        return frustum.containsPoint(this.segmentPoint);
    }
}
//# sourceMappingURL=MeshLine.js.map