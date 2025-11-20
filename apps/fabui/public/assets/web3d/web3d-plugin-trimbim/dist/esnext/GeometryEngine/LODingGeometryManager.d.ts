import { GeometryManager, InstanceGeometry } from "./GeometryManager.js";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { EntityHierarchyState } from "./EntityHierarchyState.js";
import { LayerManager } from "./LayerManager.js";
import { LODLevel } from "./GeometryBuilders/GeometryBuilder.js";
import { TextureManager } from "./TextureManager.js";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
import { Model } from "../TrimBim_generated/index.js";
import { QueryManager } from "./QueryManager.js";
export declare class LODingGeometryManager extends GeometryManager {
    private instanceIdToLineLODType;
    private instanceIdToLODLevel;
    protected instanceIdToWidth: Float32Array;
    constructor(modelId: string, messenger: AbstractWorkerMessenger, model: Model, boundingBoxManager: BoundingBoxManager, entityState: EntityHierarchyState, layerManager: LayerManager, queryManager: QueryManager, textureManager: TextureManager, materialIdMap: number[]);
    private getLineLODType;
    /**
     * Returns an InstanceGeometry corresponding to the given instance ID and builds the geometry of
     * the instance based on the given LOD level.
     * NB: The InstanceGeometry object that this method returns is reused.
     * @param instanceId The instance ID
     * @param lodLevel The LOD level to build for
     * @returns A (reused) InstanceGeometry object
     */
    getInstanceGeometry(instanceId: number, lodLevel: LODLevel): InstanceGeometry;
    protected updateInstanceGeometry(instanceId: number): void;
    protected updateInstanceState(instanceId: number, lodLevel: LODLevel): void;
    protected getLodLevel(instanceId: number): LODLevel;
    private getLodLevelByCameraDistance;
    /**
     * Builds the geometry of a line LOD representation of an instance.
     * The representation approximates the geometry using only one line, and with only information
     * about its local bounding box. This implementation creates a line that goes through the box
     * along its longest dimension. For geometry that is narrow and axis-aligned in its local
     * representation, this approximation can be very descriptive.
     * NB: Reuses the same GeometryData object.
     * @param boundingBox A local bounding box of an object
     * @returns A (reused) GeometryData object describing this line
     */
    private buildLineLOD;
}
