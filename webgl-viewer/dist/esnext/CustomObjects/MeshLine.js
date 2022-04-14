import { Vector3, Matrix4, Ray, LineSegments, Frustum, Box3, } from "three";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2";
export class MeshLine extends LineSegments2 {
    constructor(geometry, material) {
        super(geometry, material);
        this._inverseMatrix = new Matrix4();
        this._ray = new Ray();
        this._frustum = new Frustum();
        this._box = new Box3();
        this.vStart = new Vector3();
        this.vEnd = new Vector3();
        this.interPoint = new Vector3();
        this.segmentPoint = new Vector3();
        this.material = material;
        material.dashed ? material.defines.USE_DASH = "" : delete material.defines.USE_DASH;
        this.onBeforeRender = (renderer) => renderer.getSize(material.resolution);
    }
    update(vectors) {
        let positions;
        if (vectors instanceof Float32Array) {
            positions = vectors;
        }
        else {
            const positionsAttribute = this.geometry.attributes.instanceEnd;
            positions = positionsAttribute ? positionsAttribute.data.array : undefined;
            if (!positions || positions.length !== vectors.length * 3)
                positions = new Float32Array(vectors.length * 3);
            for (let i = 0; i < vectors.length; i++)
                vectors[i].toArray(positions, i * 3);
        }
        const instanceStartAttr = this.geometry.getAttribute("instanceStart");
        if (instanceStartAttr && instanceStartAttr.array.length !== positions.length * 2 - 6) {
            // TODO: LineGeometry does not support resizing, this is a hackaround. Avoid this if possible
            this.geometry = new LineGeometry();
        }
        this.geometry.setPositions(positions);
        if (this.material.dashed)
            this.computeLineDistances();
    }
    onUpload(callback) {
        const startBuffer = this.geometry.attributes.instanceStart.data;
        startBuffer.onUploadCallback = callback;
        const endBuffer = this.geometry.attributes.instanceEnd.data;
        endBuffer.onUploadCallback = callback;
    }
    raycast(caster, intersects) {
        const geometry = this.geometry;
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
            intersects.push({
                distance: distance,
                point: this.interPoint.clone(),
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