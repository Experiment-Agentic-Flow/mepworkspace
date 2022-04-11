import { GeometryDefinition, GeometryInstance, Model, ModelEntities } from "../TrimBim_generated";
import { TrimbimGeometryType, WorkerCamera } from "../common";
import { GeometryBuilder, GeometryData } from "./GeometryBuilders/GeometryBuilder";
import { BatchState, ObjectType } from "../Model/ModelBuilderTypes";
import { Box3, Frustum, Matrix4, Ray } from "three";
import { BoundingBoxManager } from "./BoundingBoxManager";
import { Checksum } from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import { HitPoint } from "./HitPoint";
import { LayerManager } from "./LayerManager";
import { EntityHierarchyState } from "./EntityHierarchyState";
import { ModelState } from "./ModelState";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/common";
import { TextureManager } from "./TextureManager";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
import { ModelGeometry } from "../TrimBim_generated/model-geometry";
export interface InstanceGeometry {
    instanceId: number;
    geometries: GeometryData | GeometryData[];
    materialId: number;
    transform: Matrix4;
    boundingBox: Box3;
}
export declare class GeometryManager {
    private modelId;
    private messenger;
    private model;
    protected boundingBoxManager: BoundingBoxManager;
    protected entityState: EntityHierarchyState;
    private layerManager;
    protected textureManager: TextureManager;
    protected materialIdMap: number[];
    protected geometryBuilders: Map<TrimbimGeometryType, GeometryBuilder>;
    protected geometry: ModelGeometry;
    protected entities: ModelEntities;
    private geometryMessenger;
    protected camera: WorkerCamera;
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
    private readonly geometryStateFull;
    protected checksum: Checksum;
    constructor(modelId: string, messenger: AbstractWorkerMessenger, model: Model, boundingBoxManager: BoundingBoxManager, entityState: EntityHierarchyState, layerManager: LayerManager, textureManager: TextureManager, materialIdMap: number[]);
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
    protected isVisibleByState(instanceId: number): boolean;
    protected getApproxPixelSize: (size: number, distance: number) => number;
    setCamera(camera: WorkerCamera): void;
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
    protected getInstanceGeometry(instanceId: number, lodLevel: number): InstanceGeometry;
    protected setInstanceState(instanceId: number, visible: boolean, selected: boolean, hovered: boolean, customMaterialId: number, lodLevel: number): void;
    private createBatchState;
    protected getEntityId(instanceId: number): number;
    protected sendGeometryState(batchId: number, objectType: ObjectType, materialId: number, textureId: number, state: BatchState, lodLevel: number): void;
    protected addGeometry(batchId: number, geometry: GeometryData, instanceIds: Float32Array, materialId: number, transform: Matrix4, boundingBox: Box3, state: BatchState, lodLevel: number, entityId?: number, cloneBuffers?: boolean): void;
    protected hideInstanceGeometry(instanceId: number, lodLevel: number): void;
    protected removeGeometry(batchId: number): void;
    getIsMesh(geometryType: TrimbimGeometryType): boolean;
    pick(definition: GeometryDefinition, snapType: SnapType, ray: Ray, frustum: Frustum): HitPoint[];
    private reportError;
    pickOnLine(instanceId: number, ray: Ray): HitPoint;
    getEntityIdsWithGeometry(): number[];
    getGridTags(instanceId: number): string[];
    dispose(): void;
}
