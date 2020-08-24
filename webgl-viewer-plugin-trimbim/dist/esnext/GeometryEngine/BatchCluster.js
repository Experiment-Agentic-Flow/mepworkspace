import incrementBatchCount from "./BatchCounter";
import { Matrix4 } from "./ThreeMath";
import { applyRotationAndScaleToVector3, affineTransformVector3, } from "./Utils";
const placement = new Matrix4();
export class BatchCluster {
    constructor(modelId, id) {
        this.modelId = modelId;
        this.id = id;
    }
    static createBatchPrototype(object) {
        return {
            indicesLength: object.geometry.indicesLength,
            verticesLength: object.geometry.verticesLength,
            normalsLength: object.geometry.normalsLength,
            uvsLength: object.geometry.uvsLength,
            pointSizesLength: object.geometry.pointSizesLength,
            instances: [object.instanceId],
            indexOffset: [0],
            indexBuffer32bit: object.geometry.verticesLength > 65535,
            id: incrementBatchCount(),
            geometryBuilt: false,
            state: {
                visible: [{ start: 0, count: Infinity }],
                selected: []
            },
            labels: object.geometry.gridLabels
        };
    }
    static addToPrototype(prototype, object) {
        const offset = prototype.indicesLength !== 0 ? prototype.indicesLength : (prototype.verticesLength / 3);
        prototype.indexOffset.push(offset);
        prototype.indicesLength += object.geometry.indicesLength;
        prototype.verticesLength += object.geometry.verticesLength;
        prototype.normalsLength += object.geometry.normalsLength;
        prototype.uvsLength += object.geometry.uvsLength;
        prototype.pointSizesLength += object.geometry.pointSizesLength;
        if (prototype.labels)
            prototype.labels.push(...object.geometry.gridLabels);
        prototype.instances.push(object.instanceId);
    }
    static addObjectToFreePrototype(prototypes, object) {
        let prototype = this.findFreeBatchPrototype(prototypes, object);
        if (prototype) {
            BatchCluster.addToPrototype(prototype, object);
        }
        else {
            prototype = BatchCluster.createBatchPrototype(object);
            prototypes.push(prototype);
        }
        return prototype;
    }
    static findFreeBatchPrototype(prototypeBatches, object) {
        for (let i = prototypeBatches.length - 1; i >= 0; i--) {
            const newVertexLength = prototypeBatches[i].verticesLength + object.geometry.verticesLength;
            const maxVertexLength = prototypeBatches[i].indexBuffer32bit ? 2147483647 : 65535;
            if (newVertexLength <= maxVertexLength)
                return prototypeBatches[i];
        }
    }
}
export class GeometryCluster extends BatchCluster {
    constructor(modelId, id, im, geom, messenger, lodManager) {
        super(modelId, id);
        this.id = id;
        this.im = im;
        this.geom = geom;
        this.messenger = messenger;
        this.lodManager = lodManager;
        this.lodLevelToBatches = new Map();
        this.lodLevelToBatches.set(0, []);
    }
    get materialId() {
        return this.id[3];
    }
    get type() {
        return this.id[4];
    }
    getBatches(lodLevel) {
        if (this.lodLevelToBatches.has(lodLevel)) {
            return this.lodLevelToBatches.get(lodLevel);
        }
        else {
            const batches = [];
            this.lodLevelToBatches.set(lodLevel, batches);
            return batches;
        }
    }
    getInstanceIds() {
        let instanceIds = [];
        for (const oldBatches of this.lodLevelToBatches.values()) {
            for (const batch of oldBatches) {
                instanceIds = instanceIds.concat(batch.instances);
            }
        }
        return instanceIds;
    }
    removeGeometry() {
        for (const batches of this.lodLevelToBatches.values()) {
            for (const batch of batches)
                this.removeBatchGeometry(batch);
        }
    }
    removeBatchGeometry(prototype) {
        if (!prototype.geometryBuilt)
            return;
        const action = {
            actionType: 0 /* REMOVAL */,
            modelId: this.modelId,
            batchId: prototype.id,
            userData: { id: prototype.id }
        };
        this.messenger.send(action);
        prototype.geometryBuilt = false;
    }
    insertObject(object, objectSize) {
        for (let i = this.lodManager.getLevelsCount() - 1; i >= 0; i--) {
            if (objectSize >= this.lodManager.getMinObjectSize(i)) {
                const prototypes = this.getBatches(i);
                return BatchCluster.addObjectToFreePrototype(prototypes, object);
            }
        }
    }
    clearBatches() {
        this.lodLevelToBatches.clear();
        this.lodLevelToBatches.set(0, []);
    }
    buildGeometry(lodLevel) {
        const lodCount = this.lodManager.getLevelsCount();
        for (let i = 0; i < lodCount; i++) {
            const newBatches = this.getBatches(i);
            if (i >= lodLevel) {
                for (const prototype of newBatches) {
                    if (prototype.geometryBuilt || prototype.instances.length === 0)
                        continue;
                    const geometry = this.buildBatchGeometry(prototype, this.min);
                    const action = {
                        actionType: 1 /* ADD */,
                        modelId: this.modelId,
                        batchId: prototype.id,
                        objectType: this.type,
                        indices: geometry.indices,
                        positions: geometry.vertices,
                        normals: geometry.normals,
                        uvs: geometry.uvs,
                        pointSizes: geometry.pointSizes,
                        userData: {
                            id: prototype.id,
                            clusterId: this.id.toString(),
                        },
                        materialId: this.materialId,
                        position: this.min,
                        state: prototype.state,
                        text: geometry.text,
                        textStyle: geometry.textStyle
                    };
                    this.messenger.send(action);
                    prototype.geometryBuilt = true;
                }
            }
            else {
                for (const prototype of newBatches)
                    this.removeBatchGeometry(prototype);
            }
        }
    }
    buildBatchGeometry(prototype, offset) {
        const geometry = {
            indices: prototype.indexBuffer32bit ? new Uint32Array(prototype.indicesLength) : new Uint16Array(prototype.indicesLength),
            vertices: new Float32Array(prototype.verticesLength),
            normals: new Int16Array(prototype.normalsLength),
            uvs: new Float32Array(prototype.uvsLength),
            pointSizes: new Float32Array(prototype.pointSizesLength),
            indexPointer: 0,
            vertexPointer: 0,
            normalPointer: 0,
            uvPointer: 0,
            pointSizePointer: 0,
            indicesLength: prototype.indicesLength,
            verticesLength: prototype.verticesLength,
            normalsLength: prototype.normalsLength,
            uvsLength: prototype.uvsLength,
            pointSizesLength: prototype.pointSizesLength
        };
        for (const id of prototype.instances) {
            const object = this.geom.getObject(id, true);
            this.im.getInstanceTransform(id, placement);
            placement.elements[12] -= offset[0];
            placement.elements[13] -= offset[1];
            placement.elements[14] -= offset[2];
            if (object.geometry) {
                this.mergeGeometry(geometry, placement, object.geometry);
            }
        }
        return geometry;
    }
    mergeGeometry(batch, instancePlacement, instanceGeometry) {
        const start = batch.indexPointer;
        const offset = batch.vertexPointer / 3;
        const length = instanceGeometry.indicesLength;
        for (let i = 0, j = start; i < length; i++, j++) {
            batch.indices[j] = instanceGeometry.indices[i] + offset;
        }
        batch.vertices.set(instanceGeometry.vertices, batch.vertexPointer);
        if (instanceGeometry.normals)
            batch.normals.set(instanceGeometry.normals, batch.normalPointer);
        affineTransformVector3(instancePlacement, batch.vertices, batch.vertexPointer, instanceGeometry.vertices.length);
        applyRotationAndScaleToVector3(instancePlacement, batch.normals, batch.normalPointer, instanceGeometry.normalsLength);
        batch.indexPointer += instanceGeometry.indicesLength;
        batch.vertexPointer += instanceGeometry.verticesLength;
        batch.normalPointer += instanceGeometry.normalsLength;
        if (instanceGeometry.uvs) {
            batch.uvs.set(instanceGeometry.uvs, batch.uvPointer);
            batch.uvPointer += instanceGeometry.uvs.length;
        }
        if (instanceGeometry.pointSizes) {
            batch.pointSizes.set(instanceGeometry.pointSizes, batch.pointSizePointer);
            batch.pointSizePointer += instanceGeometry.pointSizes.length;
        }
        batch.text = instanceGeometry.text;
        batch.textStyle = instanceGeometry.textStyle;
    }
}
export class GridCluster extends GeometryCluster {
    insertObject(object, objectSize) {
        const prototypes = this.getBatches(2);
        const prototype = BatchCluster.createBatchPrototype(object);
        prototypes.push(prototype);
        return prototype;
    }
    buildGeometry(lodLevel) {
        const newBatches = this.getBatches(2);
        for (const prototype of newBatches) {
            if (prototype.geometryBuilt || prototype.instances.length === 0)
                continue;
            const geometry = this.buildBatchGeometry(prototype, this.min);
            const transformedLabels = this.transformLabels(prototype, this.min);
            const action = {
                actionType: 1 /* ADD */,
                modelId: this.modelId,
                batchId: prototype.id,
                objectType: this.type,
                indices: geometry.indices,
                positions: geometry.vertices,
                normals: geometry.normals,
                uvs: geometry.uvs,
                pointSizes: geometry.pointSizes,
                userData: {
                    id: prototype.id,
                    clusterId: this.id.toString(),
                },
                materialId: this.materialId,
                position: this.min,
                state: prototype.state,
                gridLabels: transformedLabels
            };
            this.messenger.send(action);
            prototype.geometryBuilt = true;
        }
    }
    transformLabels(prototype, offset) {
        const transformedLabels = [];
        for (const id of prototype.instances) {
            this.im.getInstanceTransform(id, placement);
            placement.elements[12] -= offset[0];
            placement.elements[13] -= offset[1];
            placement.elements[14] -= offset[2];
            for (const label of prototype.labels) {
                const labelCopy = {
                    text: label.text,
                    position: new Float64Array(label.position),
                };
                affineTransformVector3(placement, labelCopy.position, 0, label.position.length);
                transformedLabels.push(labelCopy);
            }
        }
        return transformedLabels;
    }
}
export class PointCluster extends GeometryCluster {
    insertObject(object, objectSize) {
        const prototypes = this.getBatches(2);
        return BatchCluster.addObjectToFreePrototype(prototypes, object);
    }
}
//# sourceMappingURL=BatchCluster.js.map