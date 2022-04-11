import { Box3, Frustum, InstancedBufferAttribute, LineSegments, Matrix4, Ray, Vector3 } from "three";
const screenOffsetsBuffer = new Float32Array([-1, 0, 1, 0, 0, -1, 0, 1, 0, 0]);
export class ThickLine extends LineSegments {
    constructor(geometry, material) {
        super(geometry, material);
        this._inverseMatrix = new Matrix4();
        this._ray = new Ray();
        this._frustum = new Frustum();
        this._box = new Box3();
        this.interRay = new Vector3();
        this.interSegment = new Vector3();
        this.vStart = new Vector3();
        this.vEnd = new Vector3();
        geometry.setAttribute("screenOffset", new InstancedBufferAttribute(screenOffsetsBuffer, 2));
        // TODO: WVLineMaterial adds hardcoded opacity factor for transparent lines to be rendered correctly, use instanceCount instead
        geometry.instanceCount = screenOffsetsBuffer.length / 2;
    }
    clone() {
        return new ThickLine(this.geometry, this.material);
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
        if (geometry.isBufferGeometry) {
            const index = geometry.index;
            const attributes = geometry.attributes;
            const positionAttribute = attributes.position;
            if (index !== null) {
                const indices = index.array;
                for (let i = 0, l = indices.length - 1; i < l; i += step) {
                    const a = indices[i];
                    const b = indices[i + 1];
                    this.vStart.fromBufferAttribute(positionAttribute, a);
                    this.vEnd.fromBufferAttribute(positionAttribute, b);
                    if (!this.intersect(this._ray, this._frustum, this.vStart, this.vEnd, this.interRay))
                        continue;
                    this.interRay.applyMatrix4(this.matrixWorld);
                    const distance = caster.ray.origin.distanceTo(this.interRay);
                    if (distance < caster.near || distance > caster.far)
                        continue;
                    intersects.push({
                        distance: distance,
                        point: this.interSegment.clone(),
                        index: i,
                        object: this
                    });
                }
            }
            else {
                // This line is slightly changed from Meshline as ThickLine has different attributes
                //Original:  const positions = (geometry.attributes.instanceEnd as InterleavedBufferAttribute).data.array;
                const positions = geometry.attributes.position.array;
                for (let i = 0, l = positions.length / 3 - 1; i < l; i += step) {
                    this.vStart.fromArray(positions, 3 * i);
                    this.vEnd.fromArray(positions, 3 * i + 3);
                    if (!this.intersect(this._ray, this._frustum, this.vStart, this.vEnd, this.interRay))
                        continue;
                    this.interRay.applyMatrix4(this.matrixWorld);
                    const distance = caster.ray.origin.distanceTo(this.interRay);
                    if (distance < caster.near || distance > caster.far)
                        continue;
                    intersects.push({
                        distance: distance,
                        point: this.interSegment.clone(),
                        index: i,
                        object: this
                    });
                }
            }
        }
    }
    intersect(ray, frustum, lineStart, lineEnd, target) {
        ray.distanceSqToSegment(lineStart, lineEnd, target, this.interSegment);
        return frustum.containsPoint(this.interSegment);
    }
}
//# sourceMappingURL=ThickLine.js.map