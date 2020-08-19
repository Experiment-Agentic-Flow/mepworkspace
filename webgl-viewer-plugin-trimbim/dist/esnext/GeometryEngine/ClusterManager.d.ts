import { BatchPrototype } from "./BatchCluster";
import { BatchCluster, GeometryCluster } from "./BatchCluster";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";
import { Trimble } from "../TrimBim_generated";
import { ObjectBatchGeometryContainer, ObjectGeometryContainer } from "./GeometryBuilders/GeometryBuilder";
import { ModelState } from "./ModelState";
import { DisplayGroup } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/DisplayGroup";
import { LodManager } from "./LodManager";
import { GeometryUpdateMessenger } from "./GeometryUpdateMessenger";
export declare class ClusterManager {
    private modelId;
    private _model;
    private _im;
    private _geom;
    private _lodManager;
    private _modelState;
    private materialIds;
    private grid_size;
    clusterLUT: Map<string, GeometryCluster>;
    private _instanceIdToCluster;
    private _instanceIdToBatch;
    messenger: GeometryUpdateMessenger;
    constructor(modelId: string, _model: Trimble.Technology.TrimBim.Fbs.Model, _im: InstanceManager, _geom: GeometryManager, _lodManager: LodManager, _modelState: ModelState, materialIds: number[]);
    /**
     * Changes the material for the ids with a non-destructive change
     * @param  {number} materialId
     * @param  {number[]} instanceIds
     */
    setMaterial(instanceIds: number[], materialId: number): void;
    getMaterialId(instanceId: number): number;
    getInstanceIds(): number[];
    calculateRanges(locations: Array<{
        object: ObjectGeometryContainer;
        start: number;
        batch: BatchPrototype;
    }>): DisplayGroup[];
    /**
     * Does the inverse of addIdsToMaterial, ie. resets
     * @param  {Array<number>|TypedArray} instanceIds
     */
    resetMaterials(instanceIds: number[]): void;
    private restoreObjectState;
    private removeInstanceIdsFromClusters;
    private generateClusterId;
    getBatchGeometryByInstanceIds(instanceIds: number[]): Map<number, ObjectBatchGeometryContainer[]>;
    private getSize;
    private getCluster;
    private createCluster;
    dispose(): void;
}
export declare function expandClusterBoundingBox(cluster: BatchCluster, boundingBoxes: any, i: number): BatchCluster;
