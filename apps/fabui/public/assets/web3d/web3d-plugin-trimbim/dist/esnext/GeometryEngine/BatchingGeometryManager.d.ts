import { LODLevel } from "./GeometryBuilders/GeometryBuilder.js";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { LayerManager } from "./LayerManager.js";
import { EntityHierarchyState } from "./EntityHierarchyState.js";
import { LODingGeometryManager } from "./LODingGeometryManager.js";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
import { TextureManager } from "./TextureManager.js";
import { Model } from "../TrimBim_generated/index.js";
import { QueryManager } from "./QueryManager.js";
export declare class BatchingGeometryManager extends LODingGeometryManager {
    private readonly gridSize;
    private batches;
    private readonly instanceIdToBatchIds;
    private readonly instanceIdToLODBatchId;
    private updatedBatches;
    private batchHashToBucketSize;
    private vec3;
    private matrix;
    constructor(modelId: string, messenger: AbstractWorkerMessenger, model: Model, boundingBoxManager: BoundingBoxManager, entityState: EntityHierarchyState, layerManager: LayerManager, queryManager: QueryManager, textureManager: TextureManager, materialIds: number[]);
    createGeometryPrototypes(): Promise<void>;
    updateLoop(timestamp: number): Promise<void>;
    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    protected showInstanceGeometry(instanceId: number, lodLevel: LODLevel): void;
    protected hideInstanceGeometry(instanceId: number, lodLevel: LODLevel): void;
    private getBatchIds;
    protected setInstanceState(instanceId: number, visible: boolean, selected: boolean, hovered: boolean, customMaterialId: number, lodLevel: LODLevel): void;
    /**
     * Sets the specified states for a batch.
     * If batch wasn't already built, builds it and adds it.
     */
    private updateBatch;
    /**
     * Sets states for a batch such that the specified instance is hidden.
     * If all instances in batch are now invisible, unloads batch.
     */
    private hideFromBatch;
    /**
     * The space is split into a uniform 3D grid for batching.
     * This method decides the size of these grid cells dynamically based on the bounding box of the
     * model. Note that only the longest side of the model bounding box is considered. In the case
     * of a very flat or elongated model, only a small part of the cells will therefore be
     * populated.
     */
    private calculateGridSize;
    /**
     * Sends a state update request to main thread for all the batches marked for update.
     * It is in general much more performant to accumulate state changes on the worker-side first
     * (handled by the DisplayRanges), and only then send one state update per affected batch to the
     * main thread.
     */
    private sendUpdatedBatchStates;
    /**
     * Generates a batch ID. Must be called only once for each instance/geometry combination.
     * The batch ID defines permanently which batch this instance-geometry combination belongs.
     * NB: This implementation considers a batch to be full as soon as a geometry doesn't fit in it.
     * It does not check if future (smaller) geometries might fit, to avoid worst case O(n^2)
     * iteration, but at the cost of potentially leaving some batches quite small.
     */
    private generateBatchId;
    /**
     * Calculates a batch hash for the given instance-materialId-geometry combination.
     * One batch hash refers to a bucket of batches. The batch hash is identical to the batch id of
     * the first batch in a bucket.
     */
    private getBatchHash;
    /**
     * Create a new empty batch object.
     * @param objectType The object type of the batch
     * @param materialId The default material id of the batch (can be overridden by internal batch state)
     * @param lodLevel The LOD level of the batch (default value, 0, indicates full geometry representation)
     */
    private createBatch;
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
    private static addToBatch;
    /**
     * Assigns the given instance to its batch or batches, creating them if necessary.
     * This concerns only the full geometry of the instance, LOD versions are handled separately.
     * @param instanceId The instance id to be assigned
     * @param materialId The (default) material ID of the instance
     * @param geometries The geometry or geometries corresponding to this instance
     * @returns The batch ID(s) that this instance was assigned to
     */
    private assignInstanceToBatches;
    /**
     * Assigns the given instance to its line-based LOD representation (LOD level 1).
     * Since only two LOD levels are currently in use, it should be more efficient to treat them
     * differently in this fashion.
     */
    private assignInstanceToLODBatch;
    /**
     * Divides the entire model into batches and creates the prototypes for all batches.
     */
    private createBatches;
    /**
     * Builds all the geometry of a batch.
     * @param batch The batch to be built
     */
    private buildBatch;
    /**
     * Loads the geometry of an instance into a batch.
     * @param batch The batch being built
     * @param instanceGeometry The instance geometry to be added. This geometry must be built.
     * @param geometryIndex The index of the geometry (within the instance) to be added
     */
    private loadInstanceIntoBatch;
    /**
     * Expands the bounding box of a batch by the bounding box of an instance.
     * @param batch The batch
     * @param instanceId The instance ID
     */
    private expandBoundingBox;
    /**
     * Reads positions from a source buffer, transforms them by the given matrix, and writes them
     * into a destination buffer.
     * @param matrix The matrix to transform by
     * @param src The source buffer
     * @param dst The destination buffer
     * @param dstOffset The offset to start writing to in the destination buffer
     * @param length The length to read, in terms of scalar values
     */
    private transformPositions;
    /**
     * Reads normals from a source buffer, transforms them by the given matrix, and writes them
     * into a destination buffer.
     * @param matrix The matrix to transform by
     * @param src The source buffer
     * @param dst The destination buffer
     * @param dstOffset The offset to start writing to in the destination buffer
     * @param length The length to read, in terms of scalar values
     */
    private transformNormals;
    /**
     * Loads a batch into main thread to be rendered.
     * @param batchId The batch ID
     * @param batch The batch object
     */
    private addBatch;
    /**
     * Decides the size category of an object based on its bounding box, from a discrete set of
     * possible categories. This is done to separate tiny details from larger features and gives the
     * option to batch them separately.
     * @param bb The bounding box
     */
    private static getSizeCategory;
    /**
     * Allocates all geometry buffers for a batch.
     * @param batch A batch prototype
     */
    private static allocateBatch;
    /**
     * Frees the geometry data in a batch.
     * NB: If the batch has been added with the geometry data transferred, this method does not
     * technically free any memory, but it is required for consistency.
     * @param batch The batch to be freed
     */
    private static freeBatch;
    /**
     * Gets the BatchState of the given batch.
     * @param batch The batch
     */
    private static getState;
}
