import { ObjectGeometryContainer, Geometry } from "./GeometryBuilders/GeometryBuilder";
import incrementBatchCount from "./BatchCounter";
import {
    ActionType,
    BatchState,
    IAdd,
    IRemove,
    ObjectType,
    IAddGrid,
    IText
} from "../Model/ModelBuilderTypes";
import { Matrix4 } from "./ThreeMath";
import {
    applyRotationAndScaleToVector3,
    affineTransformVector3,
} from "./Utils";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";
import { LodManager } from "./LodManager";
import { GeometryUpdateMessenger } from "./GeometryUpdateMessenger";

const placement = new Matrix4();

export class BatchCluster {
    public min: Float64Array;
    public max: Float64Array;

    constructor(protected modelId: string, public id: Int32Array) {
    }

    static createBatchPrototype(object: ObjectGeometryContainer): BatchPrototype {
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

    static addToPrototype(prototype: BatchPrototype, object: ObjectGeometryContainer): void {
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

    static addObjectToFreePrototype(
        prototypes: BatchPrototype[],
        object: ObjectGeometryContainer
    ): BatchPrototype {
        let prototype = this.findFreeBatchPrototype(prototypes, object);

        if (prototype) {
            BatchCluster.addToPrototype(prototype, object);
        } else {
            prototype = BatchCluster.createBatchPrototype(object);
            prototypes.push(prototype);
        }

        return prototype;
    }

    static findFreeBatchPrototype(prototypeBatches: BatchPrototype[], object: ObjectGeometryContainer): BatchPrototype {
        for (let i = prototypeBatches.length - 1; i >= 0; i--) {
            const newVertexLength = prototypeBatches[i].verticesLength + object.geometry.verticesLength;
            const maxVertexLength = prototypeBatches[i].indexBuffer32bit ? 2147483647 : 65535;
            if (newVertexLength <= maxVertexLength)
                return prototypeBatches[i];
        }
    }
}

export interface BatchPrototype {
    indicesLength: number;
    verticesLength: number;
    normalsLength: number;
    uvsLength: number;
    pointSizesLength: number;
    instances: number[];
    indexOffset: number[];
    indexBuffer32bit: boolean;
    id: number;
    geometryBuilt: boolean;
    state: BatchState;
    labels?: IText[];
}

export class GeometryCluster extends BatchCluster {
    protected lodLevelToBatches: Map<number, BatchPrototype[]>;

    constructor(
        modelId: string,
        public id: Int32Array,
        protected im: InstanceManager,
        protected geom: GeometryManager,
        protected messenger: GeometryUpdateMessenger,
        protected lodManager: LodManager
    ) {
        super(modelId, id);
        this.lodLevelToBatches = new Map();
        this.lodLevelToBatches.set(0, []);
    }

    get materialId(): number {
        return this.id[3];
    }

    get type(): ObjectType {
        return this.id[4];
    }

    getBatches(lodLevel: number): BatchPrototype[] {
        if (this.lodLevelToBatches.has(lodLevel)) {
            return this.lodLevelToBatches.get(lodLevel);
        } else {
            const batches: BatchPrototype[] = [];
            this.lodLevelToBatches.set(lodLevel, batches);
            return batches;
        }
    }

    getInstanceIds(): number[] {
        let instanceIds: number[] = [];
        for (const oldBatches of this.lodLevelToBatches.values()) {
            for (const batch of oldBatches) {
                instanceIds = instanceIds.concat(batch.instances);
            }
        }
        return instanceIds;
    }

    removeGeometry(): void {
        for (const batches of this.lodLevelToBatches.values()) {
            for (const batch of batches)
                this.removeBatchGeometry(batch);
        }
    }

    protected removeBatchGeometry(prototype: BatchPrototype): void {
        if (!prototype.geometryBuilt) return;

        const action = {
            actionType: ActionType.REMOVAL,
            modelId: this.modelId,
            batchId: prototype.id,
            userData: { id: prototype.id }
        } as IRemove;
        this.messenger.send(action);
        prototype.geometryBuilt = false;
    }

    insertObject(
        object: ObjectGeometryContainer,
        objectSize: number,
    ): BatchPrototype {
        for (let i = this.lodManager.getLevelsCount() - 1; i >= 0; i--) {
            if (objectSize >= this.lodManager.getMinObjectSize(i)) {
                const prototypes = this.getBatches(i);
                return BatchCluster.addObjectToFreePrototype(prototypes, object);
            }
        }
    }

    clearBatches(): void {
        this.lodLevelToBatches.clear();
        this.lodLevelToBatches.set(0, []);
    }

    buildGeometry(lodLevel: number): void {
        const lodCount = this.lodManager.getLevelsCount();

        for (let i = 0; i < lodCount; i++) {
            const newBatches = this.getBatches(i);

            if (i >= lodLevel) {
                for (const prototype of newBatches) {
                    if (prototype.geometryBuilt || prototype.instances.length === 0)
                        continue;

                    const geometry = this.buildBatchGeometry(prototype, this.min);
                    const action = {
                        actionType: ActionType.ADD,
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
                    } as IAdd;
                    this.messenger.send(action);
                    prototype.geometryBuilt = true;
                }
            } else {
                for (const prototype of newBatches)
                    this.removeBatchGeometry(prototype);
            }
        }
    }

    protected buildBatchGeometry(prototype: BatchPrototype, offset: Float64Array): Geometry {
        const geometry: Geometry = {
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

    protected mergeGeometry(
        batch: Geometry,
        instancePlacement: Matrix4,
        instanceGeometry: Geometry
    ): void {
        const start = batch.indexPointer;
        const offset = batch.vertexPointer / 3;
        const length = instanceGeometry.indicesLength;

        for (let i = 0, j = start; i < length; i++, j++) {
            batch.indices[j] = instanceGeometry.indices[i] + offset;
        }

        batch.vertices.set(instanceGeometry.vertices, batch.vertexPointer);
        if (instanceGeometry.normals)
            batch.normals.set(instanceGeometry.normals, batch.normalPointer);

        affineTransformVector3(
            instancePlacement,
            batch.vertices,
            batch.vertexPointer,
            instanceGeometry.vertices.length
        );
        applyRotationAndScaleToVector3(
            instancePlacement,
            batch.normals,
            batch.normalPointer,
            instanceGeometry.normalsLength
        );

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

    insertObject(
        object: ObjectGeometryContainer,
        objectSize: number,
    ): BatchPrototype {
        const prototypes = this.getBatches(2);
        const prototype = BatchCluster.createBatchPrototype(object);
        prototypes.push(prototype);
        return prototype;
    }

    buildGeometry(lodLevel: number): void {
        const newBatches = this.getBatches(2);

        for (const prototype of newBatches) {
            if (prototype.geometryBuilt || prototype.instances.length === 0)
                continue;

            const geometry = this.buildBatchGeometry(prototype, this.min);
            const transformedLabels = this.transformLabels(prototype, this.min);
            const action = {
                actionType: ActionType.ADD,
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
            } as IAddGrid;
            this.messenger.send(action);
            prototype.geometryBuilt = true;
        }
    }

    transformLabels(prototype: BatchPrototype, offset: Float64Array): IText[] {
        const transformedLabels: IText[] = [];

        for (const id of prototype.instances) {
            this.im.getInstanceTransform(id, placement);

            placement.elements[12] -= offset[0];
            placement.elements[13] -= offset[1];
            placement.elements[14] -= offset[2];

            for (const label of prototype.labels) {
                const labelCopy: IText = {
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
    insertObject(
        object: ObjectGeometryContainer,
        objectSize: number,
    ): BatchPrototype {
        const prototypes = this.getBatches(2);
        return BatchCluster.addObjectToFreePrototype(prototypes, object);
    }
}
