import {
    GeometryDefinition,
    GeometryInstance,
    GridLineContainer,
    GridLineSegment,
    Model,
    ModelEntities
} from "../TrimBim_generated";
import {TrimbimGeometryType, WorkerCamera} from "../common";
import {GeometryBuilder, GeometryData} from "./GeometryBuilders/GeometryBuilder";
import {
    BRepGeometryBuilder,
    BRepWithNormalsGeometryBuilder,
    BRepWithUVGeometryBuilder
} from "./GeometryBuilders/BRepGeometryBuilder";
import {
    Mesh8GeometryBuilder,
    Mesh8TexturedGeometryBuilder,
    MeshGeometryBuilder,
    MeshTexturedGeometryBuilder
} from "./GeometryBuilders/MeshGeometryBuilder";
import {GraphicsGeometryBuilder} from "./GeometryBuilders/GraphicsGeometryBuilder";
import {SweptDiskSolidGeometryBuilder} from "./GeometryBuilders/SweptDiskSolidGeometryBuilder";
import {GridGeometryBuilder} from "./GeometryBuilders/GridGeometryBuilder";
import {
    BillboardTextGeometryBuilder,
    TexturedBillboardGeometryBuilder
} from "./GeometryBuilders/BillboardGeometryBuilder";
import {GeometryUpdateMessenger} from "./GeometryUpdateMessenger";
import {
    ActionType,
    AddGeometryBatchAction,
    BatchState,
    IUserData,
    ObjectType,
    RemoveGeometryBatchAction,
    SetBatchStateAction
} from "../Model/ModelBuilderTypes";
import {Box3, Frustum, MathUtils, Matrix4, Plane, Ray, Vector3} from "three";
import {TrimbimUtils} from "./TrimbimUtils";
import {BoundingBoxManager} from "./BoundingBoxManager";
import {Checksum} from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import {HitPoint} from "./HitPoint";
import {LayerManager} from "./LayerManager";
import {EntityHierarchyState} from "./EntityHierarchyState";
import {ModelState} from "./ModelState";
import {AlignmentGeometryBuilder} from "./GeometryBuilders/AlignmentGeometryBuilder";
import {GeometryType, SnapType} from "@technology/webgl-viewer/dist/esnext/common";
import {getPerspectiveViewWorldSize, iterate} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {LineGeometryBuilder} from "./GeometryBuilders/LineGeometryBuilder";
import {TextureManager} from "./TextureManager";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {FrustumHelper} from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
import {ModelGeometry} from "../TrimBim_generated/model-geometry";
import {ErrorMessage, MessageType} from "./WorkerMessages";

export interface InstanceGeometry {
    instanceId: number;
    geometries: GeometryData | GeometryData[];
    materialId: number;
    transform: Matrix4;
    boundingBox: Box3;
}

export class GeometryManager {
    protected geometryBuilders = new Map<TrimbimGeometryType, GeometryBuilder>();
    protected geometry: ModelGeometry;
    protected entities: ModelEntities;
    private geometryMessenger: GeometryUpdateMessenger;

    protected camera: WorkerCamera;
    private visibilityPlanes: Plane[];
    private previousCameraDirection = new Vector3();
    private previousCameraPosition = new Vector3();
    private instancesProcessedForCurrentCamera = 0;
    private instanceIndex = 0;
    updateFinished = false;

    protected instanceState: ModelState;
    protected instance = new GeometryInstance();
    protected definition = new GeometryDefinition();
    protected readonly instancesLength: number;
    protected instanceIdsSortedBySize: Int32Array;
    private readonly geometryStateFull = [{ start: 0, count: Infinity }];
    protected checksum = new Checksum();

    constructor(
        private modelId: string,
        private messenger: AbstractWorkerMessenger,
        private model: Model,
        protected boundingBoxManager: BoundingBoxManager,
        protected entityState: EntityHierarchyState,
        private layerManager: LayerManager,
        protected textureManager: TextureManager,
        protected materialIdMap: number[]
    ) {
        this.geometryMessenger = new GeometryUpdateMessenger(modelId, messenger);
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.instancesLength = this.geometry.instancesLength();
        this.instanceState = new ModelState(this.instancesLength);
        this.instanceIdsSortedBySize = new Int32Array(this.instancesLength);

        this.registerGeometryBuilders();
        this.sortInstancesBySize();
    }

    private registerGeometryBuilders(): void {
        this.registerGeometryBuilder(new BRepGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BRepWithNormalsGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BRepWithUVGeometryBuilder(this.modelId, this.geometry));

        this.registerGeometryBuilder(new MeshGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new Mesh8GeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new MeshTexturedGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new Mesh8TexturedGeometryBuilder(this.modelId, this.geometry));

        this.registerGeometryBuilder(new GraphicsGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new SweptDiskSolidGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new GridGeometryBuilder(this.modelId, this.geometry, this.textureManager));
        this.registerGeometryBuilder(new TexturedBillboardGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BillboardTextGeometryBuilder(this.modelId, this.geometry, this.textureManager));
        this.registerGeometryBuilder(new AlignmentGeometryBuilder(this.modelId, this.geometry));
    }

    async createGeometryPrototypes(): Promise<void> {
        for (const gb of this.geometryBuilders.values())
            await gb.createGeometryPrototypes();
    }

    private registerGeometryBuilder(handler: GeometryBuilder): void {
        this.geometryBuilders.set(handler.geometryType, handler);
    }

    private sortInstancesBySize(): void {
        for (let i = 0; i < this.instancesLength; i++)
            this.instanceIdsSortedBySize[i] = i;
        this.instanceIdsSortedBySize.sort((a, b) => this.boundingBoxManager.getSize(b) - this.boundingBoxManager.getSize(a));
    }

    updateLoop(timestamp: number): void {
        if (this.instancesProcessedForCurrentCamera < this.instancesLength && this.camera) {
            // process X or more instances during Y ms
            for (let i = 0; i < this.instancesLength && (performance.now() - timestamp < 10 || i < 50); i++) {
                // update larger instances first (index is restarted on camera update)
                this.updateInstanceGeometry(this.instanceIdsSortedBySize[this.instanceIndex]);
                this.instanceIndex++;
                if (this.instanceIndex >= this.instancesLength) this.instanceIndex = 0;
                this.instancesProcessedForCurrentCamera++;
            }
        }
        if (this.instancesProcessedForCurrentCamera >= this.instancesLength && !this.updateFinished) {
            this.geometryMessenger.send({ actionType: ActionType.UPDATE_FINISHED, modelId: this.modelId });
            this.updateFinished = true;
        }
    }

    protected updateInstanceState(instanceId: number, lodLevel: number, force: boolean = false): void {
        const entityId = this.getEntityId(instanceId);

        const visible = this.entityState.isVisibleByHierarchy(entityId);
        const shownVisibilityState = this.instanceState.isVisible(instanceId);
        const selected = this.entityState.isSelectedByHierarchy(entityId);
        const shownSelectionState = this.instanceState.isSelected(instanceId);
        const hovered = this.entityState.isHoveredByHierarchy(entityId);
        const shownHoverState = this.instanceState.isHovered(instanceId);
        const customMaterialId = this.entityState.getCustomMaterialIdByHierarchy(entityId);
        const shownCustomMaterialId = this.instanceState.getCustomMaterialId(instanceId);

        if (visible !== shownVisibilityState ||
            selected !== shownSelectionState ||
            hovered !== shownHoverState ||
            customMaterialId !== shownCustomMaterialId ||
            force
        ) this.setInstanceState(instanceId, visible, selected, hovered, customMaterialId, lodLevel);
    }

    private isVisible(instanceId: number): boolean {
        return this.isVisibleByCamera(instanceId) &&
            this.isVisibleByState(instanceId);
    }

    private isVisibleByCamera(instanceId: number): boolean {
        const transformedBox = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        return this.isVisibleByClipPlanes(transformedBox) &&
            this.isVisibleByCameraDistance(instanceId, transformedBox);
    }

    protected isVisibleByClipPlanes(transformedBox: Box3): boolean {
        return FrustumHelper.planesIntersectBox(this.visibilityPlanes, transformedBox);
    }

    protected isVisibleByCameraDistance(instanceId: number, transformedBox: Box3): boolean {
        const diagonal = this.boundingBoxManager.getSize(instanceId);

        // billboards
        if (diagonal === 0) return true;

        const distance = transformedBox.distanceToPoint(this.camera.position);
        const pixelSize = this.getApproxPixelSize(diagonal, distance);

        if (diagonal > 2) return pixelSize > 5;
        return pixelSize > 20;
    }

    protected isVisibleByState(instanceId: number): boolean {
        this.geometry.instances(instanceId, this.instance);
        return this.entityState.isVisibleByHierarchy(this.instance.entityId()) &&
            this.layerManager.isVisible(this.instance.layerId());
    }

    protected getApproxPixelSize = (() => {
        let perspectiveViewWorldSize: number;
        let prevCameraFov: number;

        return (size: number, distance: number): number => {
            if (this.camera.fieldOfView !== prevCameraFov) {
                perspectiveViewWorldSize = getPerspectiveViewWorldSize(this.camera.fieldOfView, 1);
                prevCameraFov = this.camera.fieldOfView;
            }

            const screenSize = size / (perspectiveViewWorldSize * distance);
            return screenSize * this.camera.resolution;
        };
    })();

    setCamera(camera: WorkerCamera): void {
        this.camera = camera;
        if (camera.trimbimSettings.geometryCacheSize !== undefined)
            GeometryBuilder.maxCacheSize = camera.trimbimSettings.geometryCacheSize;
        this.forceUpdate();
        this.restartInstanceIndex();
        if (this.camera.clipPlanes) {
            this.visibilityPlanes = [...this.camera.frustum.planes];
            this.visibilityPlanes.push(...this.camera.clipPlanes);
        }
        else {
            this.visibilityPlanes = this.camera.frustum.planes;
        }
    }

    private restartInstanceIndex(): void {
        // restart instance index to process large instances first
        // in case if camera is changed significantly
        const direction = this.camera.frustum.planes[4].normal;
        if (direction.angleTo(this.previousCameraDirection) > 10 * MathUtils.DEG2RAD) {
            this.instanceIndex = 0;
            this.previousCameraDirection.copy(direction);
        }
        if (this.camera.position.distanceToSquared(this.previousCameraPosition) > 20 * 20) {
            this.instanceIndex = 0;
            this.previousCameraPosition.copy(this.camera.position);
        }
    }

    forceUpdate(): void {
        this.updateFinished = false;
        this.instancesProcessedForCurrentCamera = 0;
        this.geometryMessenger.removePendingUpdateFinishedAction();
    }

    forceStateUpdate(entityIds: number[]): void {
        if (entityIds && this.camera) {
            for (const entityId of entityIds) {
                const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
                if (instanceIds) {
                    for (const instanceId of instanceIds)
                        this.updateInstanceGeometry(instanceId);
                }
            }
        }
        this.forceUpdate();
    }

    /**
     * Creates an InstanceGeometry object for the given instance, and populates it with meta data.
     * Does not build the geometry.
     */
    protected getEmptyInstanceGeometry = (() => {
        const transform = new Matrix4();
        const boundingBox = new Box3();
        const instanceGeometry = {} as InstanceGeometry;

        return (
            instanceId: number,
            trbInstance: GeometryInstance,
            trbDefinition: GeometryDefinition
        ): InstanceGeometry => {
            TrimbimUtils.getTransform(trbInstance, this.entities, this.geometry, transform);
            TrimbimUtils.getBoundingBox(trbDefinition, boundingBox);

            instanceGeometry.instanceId = instanceId;
            instanceGeometry.materialId = this.materialIdMap[trbInstance.surfaceMaterialId()];
            instanceGeometry.transform = transform;
            instanceGeometry.boundingBox = boundingBox;
            delete instanceGeometry.geometries;

            return instanceGeometry;
        }
    })();

    setEntityTransform(entityId: number, firstInstanceGlobalTransform: Matrix4): void {
        // TODO: make this method to take entity global transform as a parameter, instead of instance transform

        // find first instance
        for (let i = 0; i < this.instancesLength; i++) {
            this.geometry.instances(i, this.instance);
            if (this.instance.entityId() === entityId) break;
        }
        const instancePlacement = this.geometry.localPlacements(this.instance.localPlacementId())
        const instanceTransform = TrimbimUtils.placementToMatrix4(instancePlacement, new Matrix4());
        firstInstanceGlobalTransform.multiply(instanceTransform.invert());
        TrimbimUtils.setTransform(entityId, this.entities, firstInstanceGlobalTransform);

        // update cached bounding boxes
        for (let i = 0; i < this.instancesLength; i++) {
            if (this.instance.entityId() === entityId) {
                this.boundingBoxManager.calculateTransformedBoundingBox(i);
            }
        }
    }

    protected getGeometryId(instanceId: number, geometryIndex: number, lodLevel: number): number {
        return this.checksum.clear().add(instanceId).add(geometryIndex).add(lodLevel).get();
    }

    protected updateInstanceGeometry(instanceId: number): void {
        if (this.isVisible(instanceId)) {
            if (this.instanceState.isVisible(instanceId))
                this.updateInstanceState(instanceId, 0);
            else
                this.showInstanceGeometry(instanceId, 0);
        }
        else if (this.instanceState.isVisible(instanceId)) {
            this.hideInstanceGeometry(instanceId, 0);
        }
    }

    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    protected showInstanceGeometry(instanceId: number, lodLevel: number): void {
        const ig = this.getInstanceGeometry(instanceId, lodLevel);
        if (ig.geometries) {
            const entityId = this.getEntityId(instanceId);
            const isVisible = this.entityState.isVisibleByHierarchy(entityId);
            const isSelected = this.entityState.isSelectedByHierarchy(entityId);
            const isHovered = this.entityState.isHoveredByHierarchy(entityId);
            const customMaterialId = this.entityState.getCustomMaterialIdByHierarchy(entityId);

            const state = this.createBatchState(instanceId, isVisible, isSelected, isHovered, customMaterialId);
            iterate(ig.geometries, (g, i) => {
                this.addGeometry(this.getGeometryId(instanceId, i, lodLevel), g, undefined, ig.materialId, ig.transform, ig.boundingBox, state, lodLevel, entityId, true);
            });
        }
    }

    protected getInstanceGeometry(instanceId: number, lodLevel: number): InstanceGeometry {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        const instanceGeometry = this.getEmptyInstanceGeometry(instanceId, this.instance, this.definition);

        const geometryBuilder = this.geometryBuilders.get(this.definition.type());
        if (geometryBuilder) {
            try {
                instanceGeometry.geometries = geometryBuilder.getGeometries(this.definition.index(), true);
            }
            catch (e) {
                 this.reportError(e);
            }
        }

        return instanceGeometry;
    }

    protected setInstanceState(
        instanceId: number,
        visible: boolean, selected: boolean, hovered: boolean,
        customMaterialId: number,
        lodLevel: number
    ): void {
        const state = this.createBatchState(instanceId, visible, selected, hovered, customMaterialId);

        const definitionId = this.geometry.instances(instanceId, this.instance).definitionId();
        this.geometry.definitions(definitionId, this.definition);
        const geometries = this.geometryBuilders.get(this.definition.type()).getGeometries(this.definition.index(), false);
        iterate(geometries, (geometry, i) => {
            this.sendGeometryState(this.getGeometryId(instanceId, i, lodLevel), geometry.objectType, this.materialIdMap[this.instance.surfaceMaterialId()], geometry.textureId, state, lodLevel);
        });
    }

    private createBatchState(instanceId: number, isVisible: boolean, isSelected: boolean, isHovered: boolean, customMaterialId: number): BatchState {
        this.instanceState.setVisible(instanceId, isVisible);
        this.instanceState.setSelected(instanceId, isSelected);
        this.instanceState.setHovered(instanceId, isHovered);
        this.instanceState.setCustomMaterialId(instanceId, customMaterialId);
        return {
            visible: isVisible && customMaterialId === 0 ? this.geometryStateFull : undefined,
            selected: isSelected ? this.geometryStateFull : undefined,
            hovered: isHovered ? this.geometryStateFull : undefined,
            customMaterialIds: customMaterialId !== 0 ? new Map([[customMaterialId, this.geometryStateFull]]) : undefined
        } as BatchState;
    }

    protected getEntityId(instanceId: number): number {
        return this.geometry.instances(instanceId, this.instance).entityId();
    }

    protected sendGeometryState(batchId: number, objectType: ObjectType, materialId: number, textureId: number, state: BatchState, lodLevel: number): void {
        this.geometryMessenger.send({
            actionType: ActionType.SET_BATCH_STATE,
            modelId: this.modelId,
            batchId: batchId,
            objectType: objectType,
            materialId: materialId,
            textureId: textureId,
            state: state,
            lodLevel: lodLevel
        } as SetBatchStateAction);
    }

    protected addGeometry(batchId: number, geometry: GeometryData, instanceIds: Float32Array, materialId: number, transform: Matrix4, boundingBox: Box3, state: BatchState, lodLevel: number, entityId?: number, cloneBuffers: boolean = false): void {
        const positions = cloneBuffers && geometry.positions ? new Float32Array(geometry.positions) : geometry.positions; // only 32 bit arrays supported by WebGL
        const normals = cloneBuffers && geometry.normals ? new Int16Array(geometry.normals) : geometry.normals;
        const indices = cloneBuffers && geometry.indices ? geometry.indices.slice() : geometry.indices; // using slice to be same type array
        const uvs = cloneBuffers && geometry.uvs ? new Float32Array(geometry.uvs) : geometry.uvs;
        const pointUvs = cloneBuffers && geometry.pointUvs ? new Float32Array(geometry.pointUvs) : geometry.pointUvs;
        const pointSizes = cloneBuffers && geometry.pointSizes ? new Float32Array(geometry.pointSizes) : geometry.pointSizes;
        const ids = cloneBuffers && instanceIds ? new Float32Array(instanceIds) : instanceIds;

        this.geometryMessenger.send({
            actionType: ActionType.ADD_BATCH,
            modelId: this.modelId,
            objectType: geometry.objectType,
            batchId: batchId,
            userData: { id: batchId, entityId: entityId } as IUserData,
            state: state,
            indices: indices,
            positions: positions,
            normals: normals,
            uvs: uvs,
            pointUvs: pointUvs,
            pointSizes: pointSizes,
            ids: ids,
            materialId: materialId,
            textureId: geometry.textureId,
            transform: transform.clone(),
            boundingBox: boundingBox.clone(),
            lodLevel: lodLevel
        } as AddGeometryBatchAction);
    }

    protected hideInstanceGeometry(instanceId: number, lodLevel: number): void {
        this.instanceState.setVisible(instanceId, false);
        const definitionId = this.geometry.instances(instanceId, this.instance).definitionId();
        this.geometry.definitions(definitionId, this.definition);
        const geometries = this.geometryBuilders.get(this.definition.type()).getGeometries(this.definition.index(), false);
        iterate(geometries, (g, i) => {
            this.removeGeometry(this.getGeometryId(instanceId, i, lodLevel));
        });
    }

    protected removeGeometry(batchId: number): void {
        this.geometryMessenger.send({
            actionType: ActionType.REMOVE_BATCH,
            modelId: this.modelId,
            batchId: batchId,
            userData: { id: batchId } as IUserData,
        } as RemoveGeometryBatchAction);
    }

    getIsMesh(geometryType: TrimbimGeometryType): boolean {
        return this.geometryBuilders.has(geometryType) && this.geometryBuilders.get(geometryType).snapGeometryType === GeometryType.MESH;
    }

    public pick(definition: GeometryDefinition, snapType: SnapType, ray: Ray, frustum: Frustum): HitPoint[] {
        const type: number = definition.type();
        const geometryIndex: number = definition.index();

        const gb = this.geometryBuilders.get(type);
        if (gb === undefined) return [];
        try {
            const points = snapType === SnapType.POINT ? gb.pickPoint(geometryIndex, ray, frustum) :
            snapType === SnapType.LINE ? gb.pickLine(geometryIndex, ray, frustum) :
            snapType === SnapType.FACE ? gb.pickFace(geometryIndex, ray, frustum) :
            gb.pick(geometryIndex, ray, frustum);
            if (points) {
                for (const p of points)
                    p.snapGeometryType = gb.snapGeometryType;
            }
            return points;
        }
        catch (e) {
            this.reportError(e);
        }
    }

    private reportError(e: any): void {
        console.error(e);
        this.messenger.request({
            type: MessageType.ERROR,
            modelId: this.modelId,
            errorMessage: e.toString(),
            stackTrace: e.stack
        } as ErrorMessage);
    }

    pickOnLine(instanceId: number, ray: Ray): HitPoint {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);

        let hit: HitPoint = undefined;
        const gb = this.geometryBuilders.get(this.definition.type());
        if (gb instanceof LineGeometryBuilder) {
            let minRayDistSq = Infinity;
            gb.pickLineWithCallback(this.definition.index(), ray, (pointOnRay, pointOnSegment, start, end, rayDistanceSq) => {
                if (!hit) hit = {point: undefined};
                if (rayDistanceSq < minRayDistSq) {
                    minRayDistSq = rayDistanceSq;
                    hit.point = pointOnSegment.clone();
                    hit.snapLineStart = start.clone();
                    hit.snapLineEnd = end.clone();
                }
            });
        }
        else {
            throw new Error("Unable to pick on line of non line geometry");
        }
        return hit;
    }

    getEntityIdsWithGeometry(): number[] {
        const entityIds = new Set<number>();
        for (let instanceId = 0; instanceId < this.instancesLength; instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            entityIds.add(this.instance.entityId());
        }
        return Array.from(entityIds);
    }

    getGridTags(instanceId: number): string[] {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        if (this.definition.type() !== TrimbimGeometryType.GridLineContainer)
            return;

        const tags: string[] = [];
        const grid = new GridLineContainer();
        const segment = new GridLineSegment();
        this.geometry.gridLineContainers(this.definition.index(), grid);
        for (let i = 0; i < grid.gridLineSegmentsLength(); i++) {
            grid.gridLineSegments(i, segment);
            tags.push(segment.axisTag());
        }
        return tags;
    }

    dispose(): void {
        this.geometryMessenger.dispose();
        for (const gb of this.geometryBuilders.values()) gb.dispose();
    }
}
