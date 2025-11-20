import { Box3, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Sphere, Vector3 } from "three";
/*
 * Each instance is a camera-facing quad:
 *
 * (-1,1)   2---1  (1,1)
 *          | \ |
 * (-1,-1)  3---0  (1,-1)
 */
const positionAttribute = new Float32BufferAttribute([
    1, -1, 0, 1, 1, 0, -1, 1, 0,
    1, -1, 0, -1, 1, 0, -1, -1, 0,
], 3);
const _vector = new Vector3();
const _box = new Box3();
/**
 * Instanced, camera-facing quads. Like Three.js Points, but rendered as an instanced mesh instead of point primitive,
 * to avoid hardware restrictions. The wrapping object should be a Mesh.
 */
export class MeshPointsGeometry extends InstancedBufferGeometry {
    isMeshPointGeometry = true;
    constructor() {
        super();
        this.init();
    }
    init() {
        this.setAttribute('position', positionAttribute);
    }
    get instancePositionAttribute() {
        return this.getAttribute('instancePosition');
    }
    setPositions(positions, onUpload) {
        if (this.hasAttribute('instancePosition'))
            this.clear();
        this.setInstancedAttribute(new InstancedBufferAttribute(positions, 3, false, 1), 'instancePosition', onUpload);
        this.instanceCount = positions.length / 3;
    }
    setPointUv(pointUv, onUpload) {
        this.setInstancedAttribute(new InstancedBufferAttribute(pointUv, 4, false, 1), 'pointUv', onUpload);
    }
    setPointSizes(pointSize, onUpload) {
        this.setInstancedAttribute(new InstancedBufferAttribute(pointSize, 4, false, 1), 'pointSize', onUpload);
    }
    setColors(colors, onUpload) {
        this.setInstancedAttribute(new InstancedBufferAttribute(colors, 3, true, 1), 'color', onUpload);
    }
    setRotations(rotations, onUpload) {
        this.setInstancedAttribute(new InstancedBufferAttribute(rotations, 1, false, 1), 'rotation', onUpload);
    }
    clear() {
        this.deleteAttribute('instancePosition');
        this.deleteAttribute('pointUv');
        this.deleteAttribute('pointSize');
        this.deleteAttribute('color');
        this.deleteAttribute('rotation');
        this.deleteAttribute('position');
        this.dispose();
        this.init();
    }
    setInstancedAttribute(attribute, name, onUpload) {
        attribute.name = name;
        if (onUpload)
            attribute.onUploadCallback = onUpload;
        this.setAttribute(name, attribute);
    }
    addGroup(start, count, materialIndex) {
        // Mesh points are rendered with instancing, so geometry group can not be used to render partly
        this.groups.push({
            start: 0,
            count: Infinity,
            instanceOffset: start,
            instanceCount: count,
            materialIndex: materialIndex
        });
    }
    getNonInstancedGroups() {
        return this.groups.map((g) => ({ start: g.instanceOffset, count: g.instanceCount, materialIndex: g.materialIndex }));
    }
    applyMatrix4(matrix) {
        this.instancePositionAttribute.applyMatrix4(matrix);
        if (this.boundingBox)
            this.computeBoundingBox();
        if (this.boundingSphere)
            this.computeBoundingSphere();
        return this;
    }
    computeBoundingBox() {
        if (!this.boundingBox)
            this.boundingBox = new Box3();
        const position = this.instancePositionAttribute;
        if (position) {
            this.boundingBox.setFromArray(position.array);
        }
        else {
            this.boundingBox.makeEmpty();
        }
    }
    computeBoundingSphere() {
        if (!this.boundingSphere)
            this.boundingSphere = new Sphere();
        const position = this.instancePositionAttribute;
        if (position) {
            // first, find the center of the bounding sphere
            const center = this.boundingSphere.center;
            _box.setFromArray(position.array);
            _box.getCenter(center);
            // second, try to find a boundingSphere with a radius smaller than the
            // boundingSphere of the boundingBox: sqrt(3) smaller in the best case
            let maxRadiusSq = 0;
            for (let i = 0, il = position.array.length; i < il; i += 3) {
                _vector.fromArray(position.array, i);
                maxRadiusSq = Math.max(maxRadiusSq, center.distanceToSquared(_vector));
            }
            this.boundingSphere.radius = Math.sqrt(maxRadiusSq);
        }
    }
}
//# sourceMappingURL=MeshPointsGeometry.js.map