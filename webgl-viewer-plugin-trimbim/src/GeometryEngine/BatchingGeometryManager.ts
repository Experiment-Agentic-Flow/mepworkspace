import {InstanceGeometry} from "./GeometryManager";
import {GeometryData, normalLength} from "./GeometryBuilders/GeometryBuilder";
import {BatchState, ObjectType} from "../Model/ModelBuilderTypes";
import {Box3, Matrix4, Vector3} from "three";
import {BoundingBoxManager} from "./BoundingBoxManager";
import {LayerManager} from "./LayerManager";
import {EntityHierarchyState} from "./EntityHierarchyState";
import {DisplayRanges, getRangeMap, getRanges} from "./DisplayRanges";
import {iterate, MAX_16BIT_SIZE, TypedArray} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {LODingGeometryManager, LODLevel} from "./LODingGeometryManager";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {TextureManager} from "./TextureManager";
import {Model} from "../TrimBim_generated";

interface BatchGeometry extends GeometryData {
    lodLevel: LODLevel;
    ids?: Float32Array;
    position: Vector3;
    inMainThread: boolean;
    boundingBox: Box3;
    instancesLength: number;
    instanceIdToIndex: Map<number, number>;
    geometryIndices: number[];
    indexOffsets: number[];
    vertexOffsets: number[];
    visibilityRanges: DisplayRanges<boolean>;
    hoverRanges: DisplayRanges<boolean>;
    selectionRanges: DisplayRanges<boolean>;
    materialRanges: DisplayRanges<number>;
}

let usedGpuGeometryMemory = 0;

export class BatchingGeometryManager extends LODingGeometryManager {
    private readonly gridSize: number;                          // The grid size of the batches
    private batches = new Map<number, BatchGeometry>();         // All batches for this model, from batch id to batch object
    private readonly instanceIdToBatchIds: Array<number|number[]>;      // A lookup table for instance ids to their batch ID(s)
    private readonly instanceIdToLODBatchId: number[];                  // A lookup table for instance ids to their line-based LOD batch ID
    private updatedBatches = new Set<number>();                 // Batches marked for update
    private batchHashToBucketSize = new Map<number, number>();  // Generated batch ID (checksum) to number of batches with that checksum (to allow splitting)
    private vec3 = new Vector3();
    private matrix = new Matrix4();

    constructor(
        modelId: string,
        messenger: AbstractWorkerMessenger,
        model: Model,
        boundingBoxManager: BoundingBoxManager,
        entityState: EntityHierarchyState,
        layerManager: LayerManager,
        textureManager: TextureManager,
        materialIds: number[]
    ) {
        super(modelId, messenger, model, boundingBoxManager, entityState, layerManager, textureManager, materialIds);
        this.gridSize = this.calculateGridSize();
        this.instanceIdToBatchIds = new Array(this.instancesLength);
        this.instanceIdToLODBatchId = new Array(this.instancesLength);
    }

    override async createGeometryPrototypes(): Promise<void> {
        await super.createGeometryPrototypes();
        await this.createBatches();
    }

    override async updateLoop(timestamp: number): Promise<void> {
        await super.updateLoop(timestamp);
        this.sendUpdatedBatchStates();
    }

    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    protected override showInstanceGeometry(instanceId: number, lodLevel: LODLevel): void {
        // NB: Since the BatchingGeometryManager's state change functionality by necessity also
        // builds the geometry as needed, all that needs to be done here is call this method:
        this.updateInstanceState(instanceId, lodLevel);
    }

    protected override hideInstanceGeometry(instanceId: number, lodLevel: LODLevel): void {
        const batchIds = this.getBatchIds(instanceId, lodLevel);
        if (batchIds !== undefined)
            iterate(batchIds, batchId => this.hideFromBatch(batchId, instanceId));
    }

    private getBatchIds(instanceId: number, lodLevel: number): number|number[] {
        // TODO: unify instanceIdToBatchIds and instanceIdToLODBatchId maybe?
        return lodLevel === LODLevel.Full ? this.instanceIdToBatchIds[instanceId] : this.instanceIdToLODBatchId[instanceId];
    }

    protected override setInstanceState(
        instanceId: number,
        visible: boolean, selected: boolean, hovered: boolean,
        customMaterialId: number,
        lodLevel: LODLevel
    ): void {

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
        if (batchIds !== undefined) iterate(batchIds, batchId => {
            this.updateBatch(batchId, instanceId, materialInRange, visibleInRange, hoveredInRange, selectedInRange)
        });
    }

    /**
     * Sets the specified states for a batch.
     * If batch wasn't already built, builds it and adds it.
     */
    private updateBatch(
        batchId: number, instanceId: number, materialId: number,
        visible: boolean, hovered: boolean, selected: boolean,
    ): void {
        const batch = this.batches.get(batchId);
        const localIndex = batch.instanceIdToIndex.get(instanceId);
        batch.visibilityRanges.set(localIndex, visible);
        batch.hoverRanges.set(localIndex, hovered);
        batch.selectionRanges.set(localIndex, selected);
        batch.materialRanges.set(localIndex, materialId);
        if (batch.inMainThread) {
            // Batch is already built and sent to main thread. Mark it for update:
            this.updatedBatches.add(batchId);
        } else {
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
    private hideFromBatch(batchId: number, instanceId: number): void {
        const batch = this.batches.get(batchId);
        const localIndex = batch.instanceIdToIndex.get(instanceId);
        batch.visibilityRanges.set(localIndex, false);
        batch.hoverRanges.set(localIndex, false);
        batch.selectionRanges.set(localIndex, false);
        batch.materialRanges.set(localIndex, 0);

        if (batch.visibilityRanges.all(false) && batch.materialRanges.all(0)
            && usedGpuGeometryMemory > this.camera.trimbimSettings.gpuMemoryUsage) {
            // Every instance is hidden. Unload batch if tight on memory:
            this.removeGeometry(batchId);
            batch.inMainThread = false;
            usedGpuGeometryMemory -= batch.memSize;
        } else {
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
    private calculateGridSize(): number {
        const n = this.geometry.instancesLength();

        // The number of desired cells per dimension (simpler models benefit from fewer batches):
        const gridCellsPerDim = n < 1000 ? 2 : n < 10000 ? 4 : n < 100000 ? 8 : 16;

        const bbSize = this.boundingBoxManager.modelBoundingBox.getSize(this.vec3);

        return Math.ceil(                               // Ceil result into an integer at least 1
            Math.max(1, bbSize.x, bbSize.y, bbSize.z)   // Pick the longest side of the model bounding box (but at least 1, because some geometry, such as points, can have a zero bounding box)
            / gridCellsPerDim                           // Divide by the number of cells
        );
    }

    /**
     * Sends a state update request to main thread for all the batches marked for update.
     * It is in general much more performant to accumulate state changes on the worker-side first
     * (handled by the DisplayRanges), and only then send one state update per affected batch to the
     * main thread.
     */
    private sendUpdatedBatchStates(): void {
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
    private generateBatchId(instanceId: number, materialId: number, geometry: GeometryData): number {

        if (geometry.positionsLength / 3 > MAX_16BIT_SIZE)
            console.warn(`Geometry of instance ${instanceId} does not fit in 16-bit index (position size ${ geometry.positionsLength }), and will be truncated.`);

        const hash = this.getBatchHash(instanceId, materialId, geometry, LODLevel.Full);
        const bucketSize = this.batchHashToBucketSize.get(hash) || 1;

        // Batches in the same bucket are given batch IDs incrementally: (This assumes an approximately uniform hash function.)
        let batchId = hash + bucketSize - 1;
        const batch = this.batches.get(batchId);
        const size = batch ? batch.positionsLength : 0;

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
    private getBatchHash = (() => {
        const center = new Vector3();

        return (instanceId: number, materialId: number, geometry: GeometryData, lodLevel: LODLevel): number => {
            const bb = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
            bb.getCenter(center);

            const gridSize = lodLevel === LODLevel.Full ? this.gridSize : this.gridSize * 10;
            const sizeCategory = BatchingGeometryManager.getSizeCategory(bb);

            // Calculate a checksum using the following keys:
            this.checksum.clear()
                .add(geometry.objectType)
                .add(materialId)
                .add(center.x - center.x % gridSize)       // These three values...
                .add(center.y - center.y % gridSize)       // together can be viewed...
                .add(center.z - center.z % gridSize)       // as a spatial hash.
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
    private createBatch(objectType: ObjectType, materialId: number, lodLevel: LODLevel): BatchGeometry {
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
        } as BatchGeometry;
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
    private static addToBatch(batch: BatchGeometry, geometry: GeometryData, instanceId: number, geometryIndex: number): void {
        batch.instanceIdToIndex.set(instanceId, batch.instancesLength);
        batch.instancesLength++;
        batch.geometryIndices.push(geometryIndex);
        batch.indexOffsets.push(batch.indicesLength || 0);
        batch.vertexOffsets.push((batch.positionsLength || 0) / 3);

        if (geometry.indicesLength)     batch.indicesLength += geometry.indicesLength;
        if (geometry.positionsLength)   batch.positionsLength += geometry.positionsLength;
        if (geometry.normalsLength)     batch.normalsLength += geometry.normalsLength;
        if (geometry.uvsLength)         batch.uvsLength += geometry.uvsLength;
        if (geometry.pointUvsLength)    batch.pointUvsLength += geometry.pointUvsLength;
        if (geometry.pointSizesLength)  batch.pointSizesLength += geometry.pointSizesLength;

        if (geometry.materialId !== undefined) batch.materialId = geometry.materialId;
        if (geometry.textureId !== undefined) batch.textureId = geometry.textureId;
    }

    /**
     * Assigns the given instance to its batch or batches, creating them if necessary.
     * This concerns only the full geometry of the instance, LOD versions are handled separately.
     * @param instanceId The instance id to be assigned
     * @param materialId The (default) material ID of the instance
     * @param geometries The geometry or geometries corresponding to this instance
     * @returns The batch ID(s) that this instance was assigned to
     */
    private assignInstanceToBatches(
        instanceId: number,
        materialId: number,
        geometries: GeometryData | GeometryData[]
    ): number | number[] {
        let batchIds: number | number[] = undefined;

        iterate(geometries, (geometry, geometryIndex) => {
            const batchId = this.generateBatchId(instanceId, materialId, geometry);
            if (batchIds === undefined) {
                batchIds = batchId;
            } else if (typeof batchIds === "number") {
                if (batchIds !== batchId) batchIds = [batchIds, batchId];
            } else {
                // avoiding using Set to reduce allocations
                if (!batchIds.includes(batchId)) batchIds.push(batchId);
            }

            let batch = this.batches.get(batchId);
            if (!batch) {
                batch = this.createBatch(geometry.objectType, materialId, LODLevel.Full);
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
    private assignInstanceToLODBatch = (() => {
        const placeholderGeometry = {
            objectType: ObjectType.LINE,
            positionsLength: 6,
        } as GeometryData;

        return (instanceId: number, materialId: number): number => {
            const batchId = this.getBatchHash(instanceId, materialId, placeholderGeometry, LODLevel.Line);

            let batch = this.batches.get(batchId);
            if (!batch) {
                batch = this.createBatch(placeholderGeometry.objectType, materialId, LODLevel.Line);
                this.batches.set(batchId, batch);
            }
            BatchingGeometryManager.addToBatch(batch, placeholderGeometry, instanceId, 0);
            return batchId;
        }
    })();

    /**
     * Divides the entire model into batches and creates the prototypes for all batches.
     */
    private createBatches(): void {

        // Assign every instance to a batch:
        for (let instanceId = 0; instanceId < this.instancesLength; ++instanceId) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            const materialId = this.materialIdMap[this.instance.surfaceMaterialId()];

            const geometryBuilder = this.geometryBuilders.get(this.definition.type());
            if (!geometryBuilder) continue;
            const geometries = geometryBuilder.getGeometries(this.definition.index(), false);
            this.instanceIdToBatchIds[instanceId] = this.assignInstanceToBatches(instanceId, materialId, geometries);

            // If instance is of mesh type, it can be approximated by a line LOD version:
            if (geometryBuilder.snapGeometryType === GeometryType.MESH)
                this.instanceIdToLODBatchId[instanceId] = this.assignInstanceToLODBatch(instanceId, materialId);
        }

        // Initialize DisplayRanges for every batch that was created:
        for (const batch of this.batches.values()) {
            batch.visibilityRanges = new DisplayRanges<boolean>(batch.instancesLength, false);
            batch.hoverRanges = new DisplayRanges<boolean>(batch.instancesLength, false);
            batch.selectionRanges = new DisplayRanges<boolean>(batch.instancesLength, false);
            batch.materialRanges = new DisplayRanges<number>(batch.instancesLength, 0);
        }
    }

    /**
     * Builds all the geometry of a batch.
     * @param batch The batch to be built
     */
    private buildBatch(batch: BatchGeometry): void {
        if (!batch.positions) BatchingGeometryManager.allocateBatch(batch);
        const firstBuild = !batch.position;
        for (const [instanceId, localIndex] of batch.instanceIdToIndex) {
            const ig = this.getInstanceGeometry(instanceId, batch.lodLevel);
            if (!ig || !ig.geometries) continue;
            this.loadInstanceIntoBatch(batch, ig, batch.geometryIndices[localIndex]);
            if (firstBuild) this.expandBoundingBox(batch, instanceId);  // Bounding box is retained, so only needs to be calculated once
        }
    }

    /**
     * Loads the geometry of an instance into a batch.
     * @param batch The batch being built
     * @param instanceGeometry The instance geometry to be added. This geometry must be built.
     * @param geometryIndex The index of the geometry (within the instance) to be added
     */
    private loadInstanceIntoBatch(
        batch: BatchGeometry,
        instanceGeometry: InstanceGeometry,
        geometryIndex: number,
    ): void {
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
        this.transformPositions(
            this.matrix,
            geometry.positions, batch.positions,
            batch.vertexOffsets[localIndex] * 3, geometry.positions.length
        );

        // Transform the normals of the instance by their TrimBIM transformation and write them into
        // the batch's positions buffer:
        if (batch.normals) {
            this.transformNormals(
                this.matrix,
                geometry.normals, batch.normals,
                batch.vertexOffsets[localIndex] * 3, geometry.normals.length
            );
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

        if (geometry.objectType === ObjectType.MESH)
            batch.ids.fill(this.getEntityId(instanceGeometry.instanceId), batch.vertexOffsets[localIndex], batch.vertexOffsets[localIndex] + geometry.positionsLength / 3);
    }

    /**
     * Expands the bounding box of a batch by the bounding box of an instance.
     * @param batch The batch
     * @param instanceId The instance ID
     */
    private expandBoundingBox(batch: BatchGeometry, instanceId: number): void {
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
    private transformPositions(matrix: Matrix4, src: TypedArray, dst: TypedArray, dstOffset: number = 0, length: number): void {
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
    private transformNormals(matrix: Matrix4, src: TypedArray, dst: TypedArray, dstOffset: number = 0, length: number): void {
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
    private addBatch(batchId: number, batch: BatchGeometry): void {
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
    private static getSizeCategory(bb: Box3): number {
        const sizeSq = bb.min.distanceToSquared(bb.max);
        if (sizeSq < 0.5 * 0.5) return 0;
        if (sizeSq < 2 * 2) return 1;
        return 2;
    }

    /**
     * Allocates all geometry buffers for a batch.
     * @param batch A batch prototype
     */
    private static allocateBatch(batch: BatchGeometry): void {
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
        if (batch.objectType === ObjectType.MESH) {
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
    private static freeBatch(batch: BatchGeometry): void {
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
    private static getState = (() => {
        return (batch: BatchGeometry): BatchState => {

            // For indexed geometry, ranges are defined by index.
            // For non-indexed geometry, ranges are defined by position index.
            const offsets = batch.indicesLength ? batch.indexOffsets : batch.vertexOffsets;

            // Collect and map the ranges from the range manager.
            // If every instance has the default value, return undefined instead.
            const visible = batch.visibilityRanges.all(false) ? undefined :
                getRanges(batch.visibilityRanges, offsets, data => data);
            const hovered = batch.hoverRanges.all(false) ? undefined :
                getRanges(batch.hoverRanges, offsets, data => data);
            const selected = batch.selectionRanges.all(false) ? undefined :
                getRanges(batch.selectionRanges, offsets, data => data);
            const customMaterialIds = batch.materialRanges.all(0) ? undefined :
                getRangeMap(batch.materialRanges, offsets, data => data !== 0);

            return { visible, hovered, selected, customMaterialIds } as BatchState;
        }
    })();

}
