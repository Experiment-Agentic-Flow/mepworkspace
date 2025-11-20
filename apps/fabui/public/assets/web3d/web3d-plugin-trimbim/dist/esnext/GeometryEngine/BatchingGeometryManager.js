import { normalLength } from "./GeometryBuilders/GeometryBuilder.js";
import { Box3, Matrix4, Vector3 } from "three";
import { DisplayRanges, getRangesTyped } from "@technology/web3d/dist/esnext/Helpers/DisplayRanges.js";
import { iterate, MAX_16BIT_SIZE } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { LODingGeometryManager } from "./LODingGeometryManager.js";
let usedGpuGeometryMemory = 0;
export class BatchingGeometryManager extends LODingGeometryManager {
    gridSize; // The grid size of the batches
    batches = new Map(); // All batches for this model, from batch id to batch object
    instanceIdToBatchIds; // A lookup table for instance ids to their batch ID(s)
    instanceIdToLODBatchId; // A lookup table for instance ids to their line-based LOD batch ID
    updatedBatches = new Set(); // Batches marked for update
    batchHashToBucketSize = new Map(); // Generated batch ID (checksum) to number of batches with that checksum (to allow splitting)
    vec3 = new Vector3();
    matrix = new Matrix4();
    constructor(modelId, messenger, model, boundingBoxManager, entityState, layerManager, queryManager, textureManager, materialIds) {
        super(modelId, messenger, model, boundingBoxManager, entityState, layerManager, queryManager, textureManager, materialIds);
        this.gridSize = this.calculateGridSize();
        this.instanceIdToBatchIds = new Array(this.instancesLength);
        this.instanceIdToLODBatchId = new Array(this.instancesLength);
    }
    async createGeometryPrototypes() {
        await super.createGeometryPrototypes();
        await this.createBatches();
    }
    async updateLoop(timestamp) {
        await super.updateLoop(timestamp);
        this.sendUpdatedBatchStates();
    }
    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    showInstanceGeometry(instanceId, lodLevel) {
        // NB: Since the BatchingGeometryManager's state change functionality by necessity also
        // builds the geometry as needed, all that needs to be done here is call this method:
        this.updateInstanceState(instanceId, lodLevel);
    }
    hideInstanceGeometry(instanceId, lodLevel) {
        const batchIds = this.getBatchIds(instanceId, lodLevel);
        if (batchIds !== undefined)
            iterate(batchIds, batchId => this.hideFromBatch(batchId, instanceId));
    }
    getBatchIds(instanceId, lodLevel) {
        // TODO: unify instanceIdToBatchIds and instanceIdToLODBatchId maybe?
        return lodLevel === 0 /* LODLevel.Full */ ? this.instanceIdToBatchIds[instanceId] : this.instanceIdToLODBatchId[instanceId];
    }
    setInstanceState(instanceId, visible, selected, hovered, customMaterialId, lodLevel) {
        // Update instance states:
        this.instanceState.setVisible(instanceId, true);
        this.instanceState.setHovered(instanceId, hovered);
        this.instanceState.setSelected(instanceId, selected);
        this.instanceState.setCustomMaterialId(instanceId, customMaterialId);
        // Calculate display range states of the batch for this instance:
        const hoveredInRange = hovered;
        const materialInRange = customMaterialId;
        const visibleInRange = customMaterialId === 0;
        const selectedInRange = selected;
        // Update batch(es) of this instance with the states:
        const batchIds = this.getBatchIds(instanceId, lodLevel);
        if (batchIds !== undefined)
            iterate(batchIds, batchId => {
                this.updateBatch(batchId, instanceId, materialInRange, visibleInRange, hoveredInRange, selectedInRange);
            });
    }
    /**
     * Sets the specified states for a batch.
     * If batch wasn't already built, builds it and adds it.
     */
    updateBatch(batchId, instanceId, materialId, visible, hovered, selected) {
        const batch = this.batches.get(batchId);
        const localIndex = batch.instanceIdToIndex.get(instanceId);
        batch.visibilityRanges.set(localIndex, visible);
        batch.hoverRanges.set(localIndex, hovered);
        batch.selectionRanges.set(localIndex, selected);
        batch.materialRanges.set(localIndex, materialId);
        if (batch.inMainThread) {
            // Batch is already built and sent to main thread. Mark it for update:
            this.updatedBatches.add(batchId);
        }
        else {
            // Build and add batch:
            this.buildBatch(batch);
            this.addBatch(batchId, batch);
            batch.inMainThread = true;
            BatchingGeometryManager.freeBatch(batch);
        }
    }
    /**
     * Sets states for a batch such that the specified instance is hidden.
     * If all instances in batch are now invisible, unloads batch.
     */
    hideFromBatch(batchId, instanceId) {
        const batch = this.batches.get(batchId);
        const localIndex = batch.instanceIdToIndex.get(instanceId);
        batch.visibilityRanges.set(localIndex, false);
        batch.hoverRanges.set(localIndex, false);
        batch.selectionRanges.set(localIndex, false);
        batch.materialRanges.set(localIndex, 0);
        if (batch.visibilityRanges.all(false) && batch.materialRanges.all(0)
            && usedGpuGeometryMemory > this.trimbimSettings.gpuMemoryUsage) {
            // Every instance is hidden. Unload batch if tight on memory:
            this.removeGeometry(batchId);
            batch.inMainThread = false;
            usedGpuGeometryMemory -= batch.memSize;
        }
        else {
            // Mark batch for update:
            this.updatedBatches.add(batchId);
        }
    }
    /**
     * The space is split into a uniform 3D grid for batching.
     * This method decides the size of these grid cells dynamically based on the bounding box of the
     * model. Note that only the longest side of the model bounding box is considered. In the case
     * of a very flat or elongated model, only a small part of the cells will therefore be
     * populated.
     */
    calculateGridSize() {
        const bbSize = this.boundingBoxManager.modelBoundingBox.getSize(this.vec3);
        return Math.max(40, Math.ceil(Math.max(bbSize.x, bbSize.y, bbSize.z) / 8));
    }
    /**
     * Sends a state update request to main thread for all the batches marked for update.
     * It is in general much more performant to accumulate state changes on the worker-side first
     * (handled by the DisplayRanges), and only then send one state update per affected batch to the
     * main thread.
     */
    sendUpdatedBatchStates() {
        for (const batchId of this.updatedBatches) {
            const batch = this.batches.get(batchId);
            const state = BatchingGeometryManager.getState(batch);
            this.sendGeometryState(batchId, batch.objectType, batch.materialId, batch.textureId, state, batch.lodLevel);
        }
        this.updatedBatches.clear();
    }
    /**
     * Generates a batch ID. Must be called only once for each instance/geometry combination.
     * The batch ID defines permanently which batch this instance-geometry combination belongs.
     * NB: This implementation considers a batch to be full as soon as a geometry doesn't fit in it.
     * It does not check if future (smaller) geometries might fit, to avoid worst case O(n^2)
     * iteration, but at the cost of potentially leaving some batches quite small.
     */
    generateBatchId(instanceId, materialId, geometry) {
        if (geometry.positionsLength / 3 > MAX_16BIT_SIZE)
            console.warn(`Geometry of instance ${instanceId} does not fit in 16-bit index (position size ${geometry.positionsLength}), and will be truncated.`);
        const hash = this.getBatchHash(instanceId, materialId, geometry, geometry.lodLevel === undefined ? 0 /* LODLevel.Full */ : geometry.lodLevel);
        const bucketSize = this.batchHashToBucketSize.get(hash) || 1;
        // Batches in the same bucket are given batch IDs incrementally: (This assumes an approximately uniform hash function.)
        let batchId = hash + bucketSize - 1;
        const batch = this.batches.get(batchId);
        const size = batch ? batch.positionsLength : 0;
        const indexSize = batch ? batch.indicesLength : 0;
        // If geometry doesn't fit in current batch, expand bucket and define a new batch:
        if (size + geometry.positionsLength > MAX_16BIT_SIZE) {
            batchId++;
            this.batchHashToBucketSize.set(hash, bucketSize + 1);
        }
        return batchId;
    }
    /**
     * Calculates a batch hash for the given instance-materialId-geometry combination.
     * One batch hash refers to a bucket of batches. The batch hash is identical to the batch id of
     * the first batch in a bucket.
     */
    getBatchHash = (() => {
        const center = new Vector3();
        return (instanceId, materialId, geometry, lodLevel) => {
            const bb = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
            bb.getCenter(center);
            const gridSize = lodLevel === 0 /* LODLevel.Full */ ? this.gridSize : this.gridSize * 10;
            const sizeCategory = BatchingGeometryManager.getSizeCategory(bb);
            // Calculate a checksum using the following keys:
            this.checksum.clear()
                .add(geometry.objectType)
                .add(materialId)
                .add(center.x - center.x % gridSize) // These three values...
                .add(center.y - center.y % gridSize) // together can be viewed...
                .add(center.z - center.z % gridSize) // as a spatial hash.
                .add(sizeCategory)
                .add(lodLevel)
                .add(geometry.uvsLength > 0)
                .add(geometry.textureId);
            return this.checksum.get();
        };
    })();
    /**
     * Create a new empty batch object.
     * @param objectType The object type of the batch
     * @param materialId The default material id of the batch (can be overridden by internal batch state)
     * @param lodLevel The LOD level of the batch (default value, 0, indicates full geometry representation)
     */
    createBatch(objectType, materialId, lodLevel) {
        return {
            lodLevel: lodLevel,
            objectType: objectType,
            materialId: materialId,
            indicesLength: 0,
            positionsLength: 0,
            normalsLength: 0,
            uvsLength: 0,
            pointUvsLength: 0,
            pointSizesLength: 0,
            inMainThread: false,
            boundingBox: new Box3(),
            instancesLength: 0,
            instanceIdToIndex: new Map(),
            geometryIndices: [],
            indexOffsets: [],
            vertexOffsets: []
        };
    }
    /**
     * Adds the geometry prototype of an instance to a batch.
     * The batch is expanded to include the instance and is populated with its meta data, such as
     * recording the offsets for the geometry buffers.
     * No geometry data is loaded into the batch yet.
     * @param batch The batch to be expanded
     * @param geometry The geometry prototype to be added
     * @param instanceId The instance ID of the geometry prototype
     * @param geometryIndex The geometry index of the prototype for this instance
     */
    static addToBatch(batch, geometry, instanceId, geometryIndex) {
        batch.instanceIdToIndex.set(instanceId, batch.instancesLength);
        batch.instancesLength++;
        batch.geometryIndices.push(geometryIndex);
        batch.indexOffsets.push(batch.indicesLength || 0);
        batch.vertexOffsets.push((batch.positionsLength || 0) / 3);
        if (geometry.indicesLength)
            batch.indicesLength += geometry.indicesLength;
        if (geometry.positionsLength)
            batch.positionsLength += geometry.positionsLength;
        if (geometry.normalsLength)
            batch.normalsLength += geometry.normalsLength;
        if (geometry.uvsLength)
            batch.uvsLength += geometry.uvsLength;
        if (geometry.pointUvsLength)
            batch.pointUvsLength += geometry.pointUvsLength;
        if (geometry.pointSizesLength)
            batch.pointSizesLength += geometry.pointSizesLength;
        if (geometry.materialId !== undefined)
            batch.materialId = geometry.materialId;
        if (geometry.textureId !== undefined)
            batch.textureId = geometry.textureId;
    }
    /**
     * Assigns the given instance to its batch or batches, creating them if necessary.
     * This concerns only the full geometry of the instance, LOD versions are handled separately.
     * @param instanceId The instance id to be assigned
     * @param materialId The (default) material ID of the instance
     * @param geometries The geometry or geometries corresponding to this instance
     * @returns The batch ID(s) that this instance was assigned to
     */
    assignInstanceToBatches(instanceId, materialId, geometries) {
        let batchIds = undefined;
        iterate(geometries, (geometry, geometryIndex) => {
            const batchId = this.generateBatchId(instanceId, materialId, geometry);
            if (batchIds === undefined) {
                batchIds = batchId;
            }
            else if (typeof batchIds === "number") {
                if (batchIds !== batchId)
                    batchIds = [batchIds, batchId];
            }
            else {
                // avoiding using Set to reduce allocations
                if (!batchIds.includes(batchId))
                    batchIds.push(batchId);
            }
            let batch = this.batches.get(batchId);
            if (!batch) {
                batch = this.createBatch(geometry.objectType, materialId, geometry.lodLevel === undefined ? 0 /* LODLevel.Full */ : geometry.lodLevel);
                this.batches.set(batchId, batch);
            }
            BatchingGeometryManager.addToBatch(batch, geometry, instanceId, geometryIndex);
        });
        return batchIds;
    }
    /**
     * Assigns the given instance to its line-based LOD representation (LOD level 1).
     * Since only two LOD levels are currently in use, it should be more efficient to treat them
     * differently in this fashion.
     */
    assignInstanceToLODBatch = (() => {
        const placeholderGeometry = {
            objectType: 1 /* ObjectType.LINE */,
            positionsLength: 6,
        };
        return (instanceId, materialId) => {
            const batchId = this.getBatchHash(instanceId, materialId, placeholderGeometry, 1 /* LODLevel.Line */);
            let batch = this.batches.get(batchId);
            if (!batch) {
                batch = this.createBatch(placeholderGeometry.objectType, materialId, 1 /* LODLevel.Line */);
                this.batches.set(batchId, batch);
            }
            BatchingGeometryManager.addToBatch(batch, placeholderGeometry, instanceId, 0);
            return batchId;
        };
    })();
    /**
     * Divides the entire model into batches and creates the prototypes for all batches.
     */
    createBatches() {
        // Assign every instance to a batch:
        for (let instanceId = 0; instanceId < this.instancesLength; ++instanceId) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            const materialId = this.materialIdMap[this.instance.surfaceMaterialId()];
            const geometryBuilder = this.geometryBuilders.get(this.definition.type());
            if (!geometryBuilder)
                continue;
            const geometries = this.getGeometries(geometryBuilder, this.definition.index(), false, 0 /* LODLevel.Full */);
            this.instanceIdToBatchIds[instanceId] = this.assignInstanceToBatches(instanceId, materialId, geometries);
            // If can be approximated by a line LOD:
            if (geometryBuilder.lineLODType === 1 /* LineLODType.BoundingBoxGenerated */)
                this.instanceIdToLODBatchId[instanceId] = this.assignInstanceToLODBatch(instanceId, materialId);
            else if (geometryBuilder.lineLODType === 2 /* LineLODType.BuilderGenerated */) {
                const lodGeometries = this.getGeometries(geometryBuilder, this.definition.index(), false, 1 /* LODLevel.Line */);
                this.instanceIdToWidth[instanceId] = lodGeometries.lodWidth;
                this.instanceIdToLODBatchId[instanceId] = this.assignInstanceToBatches(instanceId, materialId, lodGeometries);
            }
        }
        // Initialize DisplayRanges for every batch that was created:
        for (const batch of this.batches.values()) {
            batch.visibilityRanges = new DisplayRanges(batch.instancesLength, false);
            batch.hoverRanges = new DisplayRanges(batch.instancesLength, false);
            batch.selectionRanges = new DisplayRanges(batch.instancesLength, false);
            batch.materialRanges = new DisplayRanges(batch.instancesLength, 0);
        }
    }
    /**
     * Builds all the geometry of a batch.
     * @param batch The batch to be built
     */
    buildBatch(batch) {
        if (!batch.positions)
            BatchingGeometryManager.allocateBatch(batch);
        const firstBuild = !batch.position;
        for (const [instanceId, localIndex] of batch.instanceIdToIndex) {
            const ig = this.getInstanceGeometry(instanceId, batch.lodLevel);
            if (!ig || !ig.geometries)
                continue;
            this.loadInstanceIntoBatch(batch, ig, batch.geometryIndices[localIndex]);
            if (firstBuild)
                this.expandBoundingBox(batch, instanceId); // Bounding box is retained, so only needs to be calculated once
        }
    }
    /**
     * Loads the geometry of an instance into a batch.
     * @param batch The batch being built
     * @param instanceGeometry The instance geometry to be added. This geometry must be built.
     * @param geometryIndex The index of the geometry (within the instance) to be added
     */
    loadInstanceIntoBatch(batch, instanceGeometry, geometryIndex) {
        const localIndex = batch.instanceIdToIndex.get(instanceGeometry.instanceId);
        const geometry = Array.isArray(instanceGeometry.geometries) ? instanceGeometry.geometries[geometryIndex] : instanceGeometry.geometries;
        // Set batch position and calculate transformation matrix:
        if (!batch.position)
            batch.position = new Vector3().fromArray(geometry.positions).applyMatrix4(instanceGeometry.transform);
        const batchPosInv = this.vec3.copy(batch.position).negate();
        this.matrix.identity()
            .setPosition(batchPosInv)
            .multiply(instanceGeometry.transform);
        // Transform the positions of the instance by their TrimBIM transformation and batch-space
        // translation, and write them into the batch's positions buffer:
        this.transformPositions(this.matrix, geometry.positions, batch.positions, batch.vertexOffsets[localIndex] * 3, geometry.positions.length);
        // Transform the normals of the instance by their TrimBIM transformation and write them into
        // the batch's positions buffer:
        if (batch.normals) {
            this.transformNormals(this.matrix, geometry.normals, batch.normals, batch.vertexOffsets[localIndex] * 3, geometry.normals.length);
        }
        // Write the indices of the instance into the buffer and add an offset:
        if (batch.indices) {
            const indexOffset = batch.indexOffsets[localIndex];
            const offset = batch.vertexOffsets[localIndex];
            for (let i = 0; i < geometry.indicesLength; i++)
                batch.indices[i + indexOffset] = geometry.indices[i] + offset;
        }
        // Write the rest of the instance's geometry data into the buffer:
        if (batch.uvs)
            batch.uvs.set(geometry.uvs, batch.vertexOffsets[localIndex] * 2);
        if (batch.pointUvs)
            batch.pointUvs.set(geometry.pointUvs, batch.vertexOffsets[localIndex] * 4);
        if (batch.pointSizes)
            batch.pointSizes.set(geometry.pointSizes, batch.vertexOffsets[localIndex] * 4);
        if (geometry.objectType === 0 /* ObjectType.MESH */)
            batch.ids.fill(this.getEntityId(instanceGeometry.instanceId), batch.vertexOffsets[localIndex], batch.vertexOffsets[localIndex] + geometry.positionsLength / 3);
    }
    /**
     * Expands the bounding box of a batch by the bounding box of an instance.
     * @param batch The batch
     * @param instanceId The instance ID
     */
    expandBoundingBox(batch, instanceId) {
        const bb = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        const batchPosInv = this.vec3.copy(batch.position).negate();
        bb.translate(batchPosInv);
        batch.boundingBox.union(bb);
    }
    /**
     * Reads positions from a source buffer, transforms them by the given matrix, and writes them
     * into a destination buffer.
     * @param matrix The matrix to transform by
     * @param src The source buffer
     * @param dst The destination buffer
     * @param dstOffset The offset to start writing to in the destination buffer
     * @param length The length to read, in terms of scalar values
     */
    transformPositions(matrix, src, dst, dstOffset = 0, length) {
        for (let i = 0; i < length; i += 3) {
            this.vec3.fromArray(src, i);
            this.vec3.applyMatrix4(matrix);
            this.vec3.toArray(dst, dstOffset + i);
        }
    }
    /**
     * Reads normals from a source buffer, transforms them by the given matrix, and writes them
     * into a destination buffer.
     * @param matrix The matrix to transform by
     * @param src The source buffer
     * @param dst The destination buffer
     * @param dstOffset The offset to start writing to in the destination buffer
     * @param length The length to read, in terms of scalar values
     */
    transformNormals(matrix, src, dst, dstOffset = 0, length) {
        for (let i = 0; i < length; i += 3) {
            this.vec3.fromArray(src, i);
            this.vec3.transformDirection(matrix);
            this.vec3.multiplyScalar(normalLength);
            this.vec3.toArray(dst, dstOffset + i);
        }
    }
    /**
     * Loads a batch into main thread to be rendered.
     * @param batchId The batch ID
     * @param batch The batch object
     */
    addBatch(batchId, batch) {
        const state = BatchingGeometryManager.getState(batch);
        if (batch.position)
            this.matrix.identity().setPosition(batch.position);
        this.addGeometry(batchId, batch, batch.ids, batch.materialId, this.matrix, batch.boundingBox, state, batch.lodLevel);
        usedGpuGeometryMemory += batch.memSize;
    }
    /**
     * Decides the size category of an object based on its bounding box, from a discrete set of
     * possible categories. This is done to separate tiny details from larger features and gives the
     * option to batch them separately.
     * @param bb The bounding box
     */
    static getSizeCategory(bb) {
        const sizeSq = bb.min.distanceToSquared(bb.max);
        if (sizeSq < 0.5 * 0.5)
            return 0;
        if (sizeSq < 2 * 2)
            return 1;
        return 2;
    }
    /**
     * Allocates all geometry buffers for a batch.
     * @param batch A batch prototype
     */
    static allocateBatch(batch) {
        batch.positions = new Float32Array(batch.positionsLength);
        batch.memSize = batch.positions.byteLength;
        if (batch.indicesLength > 0) {
            batch.indices = new Uint16Array(batch.indicesLength);
            batch.memSize += batch.indices.byteLength;
        }
        if (batch.normalsLength > 0) {
            batch.normals = new Int16Array(batch.normalsLength);
            batch.memSize += batch.normals.byteLength;
        }
        if (batch.uvsLength > 0) {
            batch.uvs = new Float32Array(batch.uvsLength);
            batch.memSize += batch.uvs.byteLength;
        }
        if (batch.pointUvsLength > 0) {
            batch.pointUvs = new Float32Array(batch.pointUvsLength);
            batch.memSize += batch.pointUvs.byteLength;
        }
        if (batch.pointSizesLength > 0) {
            batch.pointSizes = new Float32Array(batch.pointSizesLength);
            batch.memSize += batch.pointSizes.byteLength;
        }
        if (batch.objectType === 0 /* ObjectType.MESH */) {
            batch.ids = new Float32Array(batch.positionsLength / 3);
            batch.memSize += batch.ids.byteLength;
        }
    }
    /**
     * Frees the geometry data in a batch.
     * NB: If the batch has been added with the geometry data transferred, this method does not
     * technically free any memory, but it is required for consistency.
     * @param batch The batch to be freed
     */
    static freeBatch(batch) {
        delete batch.indices;
        delete batch.positions;
        delete batch.normals;
        delete batch.uvs;
        delete batch.pointUvs;
        delete batch.pointSizes;
        delete batch.ids;
    }
    /**
     * Gets the BatchState of the given batch.
     * @param batch The batch
     */
    static getState = (() => {
        return (batch) => {
            // For indexed geometry, ranges are defined by index.
            // For non-indexed geometry, ranges are defined by position index.
            const offsets = batch.indicesLength ? batch.indexOffsets : batch.vertexOffsets;
            // Collect and map the ranges from the range manager.
            // If every instance has the default value, return undefined instead.
            const visible = batch.visibilityRanges.all(false) ? undefined :
                getRangesTyped(batch.visibilityRanges, offsets, data => data);
            const hovered = batch.hoverRanges.all(false) ? undefined :
                getRangesTyped(batch.hoverRanges, offsets, data => data);
            const selected = batch.selectionRanges.all(false) ? undefined :
                getRangesTyped(batch.selectionRanges, offsets, data => data);
            let customMaterials = undefined;
            let materialIds = undefined;
            const customMaterialsCount = batch.materialRanges.count(id => id !== 0);
            if (customMaterialsCount > 0) {
                materialIds = new Uint16Array(customMaterialsCount);
                customMaterials = getRangesTyped(batch.materialRanges, offsets, id => id !== 0, (i, value) => { materialIds[i] = value; });
            }
            return { visible, hovered, selected, customMaterialRanges: customMaterials, customMaterialIds: materialIds };
        };
    })();
}
//# sourceMappingURL=BatchingGeometryManager.js.map