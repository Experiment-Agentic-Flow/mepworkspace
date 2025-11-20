import { GeometryDefinition, GeometryInstance, Model, ModelEntities } from "../TrimBim_generated/index.js";
import { TrimbimGeometryType, TrimbimSettings } from "../public-interfaces.js";
import { GeometryBuilder, GeometryData } from "./GeometryBuilders/GeometryBuilder.js";
import { BatchState, ObjectType } from "../Model/ModelBuilderTypes.js";
import { Box3, Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
import { WorkerCamera, HitPoint } from "./worker-interfaces.js";
import { LayerManager } from "./LayerManager.js";
import { EntityHierarchyState } from "./EntityHierarchyState.js";
import { ModelState } from "./ModelState.js";
import { SnapType } from "@technology/web3d/dist/esnext/common.js";
import { TextureManager } from "./TextureManager.js";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
import { ModelGeometry } from "../TrimBim_generated/index.js";
import { QueryManager } from "./QueryManager.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
export interface InstanceGeometry {
    instanceId: number;
    geometries: GeometryData | GeometryData[];
    materialId: number;
    transform: Matrix4;
    boundingBox: Box3;
}
/**
 * This class managers trimbim geometry building and picking
 * All GeometryBuilder implementations are initialized here
 */
export declare class GeometryManager {
    private modelId;
    private messenger;
    protected boundingBoxManager: BoundingBoxManager;
    protected entityState: EntityHierarchyState;
    private layerManager;
    private queryManager;
    protected textureManager: TextureManager;
    protected materialIdMap: number[];
    protected geometryBuilders: Map<TrimbimGeometryType, GeometryBuilder>;
    protected geometry: ModelGeometry;
    protected entities: ModelEntities;
    private geometryMessenger;
    protected camera: WorkerCamera;
    protected trimbimSettings: TrimbimSettings;
    private visibilityPlanes;
    private previousCameraDirection;
    private previousCameraPosition;
    private instancesProcessedForCurrentCamera;
    private instanceIndex;
    updateFinished: boolean;
    protected instanceState: ModelState;
    protected instance: GeometryInstance;
    protected definition: GeometryDefinition;
    protected readonly instancesLength: number;
    protected instanceIdsSortedBySize: Int32Array;
    protected checksum: Checksum;
    private centerPicker;
    private get geometryStateFull();
    constructor(modelId: string, messenger: AbstractWorkerMessenger, model: Model, boundingBoxManager: BoundingBoxManager, entityState: EntityHierarchyState, layerManager: LayerManager, queryManager: QueryManager, textureManager: TextureManager, materialIdMap: number[]);
    private registerGeometryBuilders;
    createGeometryPrototypes(): Promise<void>;
    private registerGeometryBuilder;
    private sortInstancesBySize;
    updateLoop(timestamp: number): void;
    protected updateInstanceState(instanceId: number, lodLevel: number, force?: boolean): void;
    private isVisible;
    private isVisibleByCamera;
    protected isVisibleByClipPlanes(transformedBox: Box3): boolean;
    protected isVisibleByCameraDistance(instanceId: number, transformedBox: Box3): boolean;
    isVisibleByState(instanceId: number): boolean;
    protected getApproxPixelSize: (size: number, distance: number) => number;
    setCamera(camera: WorkerCamera): void;
    setSettings(trimbimSettings: TrimbimSettings): void;
    private restartInstanceIndex;
    forceUpdate(): void;
    forceStateUpdate(entityIds: number[]): void;
    /**
     * Creates an InstanceGeometry object for the given instance, and populates it with meta data.
     * Does not build the geometry.
     */
    protected getEmptyInstanceGeometry: (instanceId: number, trbInstance: GeometryInstance, trbDefinition: GeometryDefinition) => InstanceGeometry;
    setEntityTransform(entityId: number, firstInstanceGlobalTransform: Matrix4): void;
    protected getGeometryId(instanceId: number, geometryIndex: number, lodLevel: number): number;
    protected updateInstanceGeometry(instanceId: number): void;
    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    protected showInstanceGeometry(instanceId: number, lodLevel: number): void;
    protected getGeometries(geometryBuilder: GeometryBuilder, geometryIndex: number, buildIfEmpty: boolean, lodLevel: number): GeometryData | GeometryData[];
    getInstanceGeometry(instanceId: number, lodLevel: number): InstanceGeometry;
    protected setInstanceState(instanceId: number, visible: boolean, selected: boolean, hovered: boolean, customMaterialId: number, lodLevel: number): void;
    private createBatchState;
    protected getEntityId(instanceId: number): number;
    protected sendGeometryState(batchId: number, objectType: ObjectType, materialId: number, textureId: number, state: BatchState, lodLevel: number): void;
    protected addGeometry(batchId: number, geometry: GeometryData, instanceIds: Float32Array, materialId: number, transform: Matrix4, boundingBox: Box3, state: BatchState, lodLevel: number, entityId?: number, cloneBuffers?: boolean): void;
    protected hideInstanceGeometry(instanceId: number, lodLevel: number): void;
    protected removeGeometry(batchId: number): void;
    getIsMesh(geometryType: TrimbimGeometryType): boolean;
    pick: (definition: GeometryDefinition, entityId: number, snapType: SnapType, ray: Ray, frustum: Frustum, clipPlanes: Plane[]) => HitPoint[];
    private pickSection;
    private pickCenter;
    private reportError;
    pickFollowLine(instanceId: number, ray: Ray, pointIterator: {
        originPointId?: number;
        currentPointId: number;
    }): HitPoint;
    collide(definition: GeometryDefinition, capsule: Capsule, intersection: {
        normal: Vector3;
        depth: number;
    }): boolean;
    getEntityIdsWithGeometry(): number[];
    getGridTags(instanceId: number): string[];
    dispose(): void;
}
