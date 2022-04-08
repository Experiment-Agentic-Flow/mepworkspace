import {Hit} from "./HitPoint";
import {MaterialManager} from "./MaterialManager";
import {
    DwgXref,
    Entity,
    HierarchyType,
    IMetaMaterial, Long,
    Product,
    PropertyAggregation,
    PropertyDefinition,
    PropertySet,
    TrimbimGeometryType,
    TrimbimPickPriority,
    WorkerCamera
} from "../common";
import {Box3, Frustum, Matrix4, Ray} from "three";
import {LayerManager} from "./LayerManager";
import {TrimbimWorkerProtocol} from "../Model/TrimbimWorkerProtocol";
import {SnapType} from "@technology/webgl-viewer/dist/esnext/common";
import {GeometryManager} from "./GeometryManager";
import {BoundingBoxManager} from "./BoundingBoxManager";
import {PickManager} from "./PickManager";
import {EntityHierarchyState} from "./EntityHierarchyState";
import {HierarchyManager} from "./HierarchyManager";
import {StaticBoundingBoxManager} from "./StaticBoundingBoxManager";
import {BatchingGeometryManager} from "./BatchingGeometryManager";
import {QueryManager} from "./QueryManager";
import {TextureManager} from "./TextureManager";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {Model} from "../TrimBim_generated";
import {ByteBuffer} from "flatbuffers";

export class WorkerTrimbimModel implements TrimbimWorkerProtocol {
    private model: Model;
    private geometryManager: GeometryManager;
    private materialManager: MaterialManager;
    private textureManager: TextureManager;
    private boundingBoxManager: BoundingBoxManager;
    private pickManager: PickManager;
    private layerManager: LayerManager;
    private entityState: EntityHierarchyState;
    private hierarchyManager: HierarchyManager;
    private queryManager: QueryManager;
    private camera: WorkerCamera;

    constructor(private modelId: string, buffer: ArrayBuffer, private messenger: AbstractWorkerMessenger, private editing: boolean) {
        const buf = new ByteBuffer(new Uint8Array(buffer));
        this.model = Model.getRootAsModel(buf);

        this.layerManager = new LayerManager(this.model);
        this.boundingBoxManager = editing ? new BoundingBoxManager(this.model) : new StaticBoundingBoxManager(this.model);
        this.textureManager = new TextureManager(modelId, messenger);
        this.materialManager = new MaterialManager(modelId, this.textureManager, (m, t) => messenger.request(m, t));
        this.hierarchyManager = new HierarchyManager(this.model);
        this.entityState = new EntityHierarchyState(this.model, this.hierarchyManager);
    }

    async createCaches(): Promise<void> {
        await this.textureManager.sendModelTextures(this.model);
        const materialIdMap = this.materialManager.sendModelMaterials(this.model);

        // model editing requires batching to be disabled
        this.geometryManager = this.editing ? new GeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.textureManager, materialIdMap) :
            new BatchingGeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.textureManager, materialIdMap);
        this.pickManager = new PickManager(this.model, this.boundingBoxManager, this.geometryManager, this.entityState, this.layerManager);
        this.queryManager = new QueryManager(this.model, this.boundingBoxManager, this.hierarchyManager);
        await this.geometryManager.createGeometryPrototypes();
    }

    updateLoop(timestamp: number): boolean {
        this.geometryManager.updateLoop(timestamp);
        return this.geometryManager.updateFinished;
    }

    pick(ray: Ray, frustum: Frustum, navigation: boolean): Hit {
        if (!this.camera) return; // geometry update paused
        return this.pickManager.pick(ray, frustum, this.camera.clipPlanes, navigation);
    }

    pickSnapped(ray: Ray, frustum: Frustum, snapTypes: SnapType[]): Hit[] {
        if (!this.camera) return; // geometry update paused
        return this.pickManager.pickSnapped(ray, frustum, snapTypes, this.camera.clipPlanes);
    }

    pickOnLine(entityId: number, ray: Ray): Hit {
        return this.pickManager.pickOnLine(entityId, ray);
    }

    getHierarchyRoots(hierarchyType?: HierarchyType): number[] {
        return this.hierarchyManager.getRoots(hierarchyType);
    }

    getHierarchyOrphans(entityIds: number[], hierarchyType?: HierarchyType): number[] {
        return this.hierarchyManager.getOrphans(entityIds, hierarchyType);
    }

    getEntityIdsWithGeometry(): number[] {
        return this.geometryManager.getEntityIdsWithGeometry();
    }

    getHierarchyParents(entityIds: number[], hierarchyType?: HierarchyType, recursive?: boolean, containedOnly?: boolean): number[] {
        return this.hierarchyManager.getParents(entityIds, hierarchyType, recursive, containedOnly);
    }

    getHierarchyChildren(entityIds: number[], recursive: boolean): number[] {
        return this.hierarchyManager.getChildren(entityIds, recursive);
    }

    areaPick(frustum: Frustum, containedOnly: boolean): number[] {
        if (!this.camera) return; // geometry update paused
        return this.pickManager.areaPick(frustum, this.camera.clipPlanes, containedOnly);
    }

    setSelection(entityIds: number[]): void {
        this.entityState.clearSelection();
        this.forEachEntity(entityIds, entityId => this.entityState.setSelected(entityId, true));
        this.geometryManager.forceStateUpdate(entityIds);
    }

    private forEachEntity(entityIds: number[], loop: (entityId: number, i: number) => void): void {
        if (entityIds)
            for (let i = 0; i < entityIds.length; i++) loop(entityIds[i], i);
        else
            for (let entityId = 0; entityId < this.entityState.length; entityId++) loop(entityId, entityId);
    }

    setHovered(entityIds: number[]): void {
        this.entityState.resetHovered();
        this.forEachEntity(entityIds, entityId => this.entityState.setHovered(entityId, true));
        this.geometryManager.forceStateUpdate(entityIds);
    }

    setCustomMaterial(entityIds: number[], material: IMetaMaterial): void {
        // copy some parameters from old materials
        const newMaterials: IMetaMaterial[] = [];
        this.forEachEntity(entityIds, entityId => {
            const oldMatId = this.entityState.getCustomMaterialId(entityId);

            if (oldMatId) {
                const oldMat = this.materialManager.getMaterial(oldMatId);
                const newMat = Object.assign({}, material) as IMetaMaterial;

                if (newMat.color === undefined && oldMat.color !== undefined) newMat.color = oldMat.color;
                if (newMat.opacity === undefined && oldMat.opacity !== undefined) newMat.opacity = oldMat.opacity;
                if (newMat.transparent === undefined && oldMat.transparent !== undefined) newMat.transparent = oldMat.transparent;
                if (newMat.side === undefined && oldMat.side !== undefined) newMat.side = oldMat.side;
                if (newMat.textureId === undefined && oldMat.textureId !== undefined) newMat.textureId = oldMat.textureId;
                newMaterials.push(newMat);
            }
            else {
                newMaterials.push(material);
            }
        });

        const materialIds = this.materialManager.sendMaterials(newMaterials);
        this.forEachEntity(entityIds, (entityId, i) => {
            this.entityState.setCustomMaterialId(entityId, materialIds[i]);
        });
        this.geometryManager.forceStateUpdate(entityIds);
    }

    getCustomMaterials(entityIds: number[]): IMetaMaterial[] {
        const result: IMetaMaterial[] = [];
        this.forEachEntity(entityIds, entityId => {
            const materialId = this.entityState.getCustomMaterialId(entityId);
            result.push(materialId ? this.materialManager.getMaterial(materialId) : undefined);
        });
        return result;
    }

    getCustomMaterialEntityIds(): number[] {
        const result: number[] = [];
        for (let entityId = 0; entityId < this.entityState.length; entityId++)
            if (this.entityState.getCustomMaterialId(entityId)) result.push(entityId);
        return result;
    }

    setVisibility(entityIds: number[], visible: boolean): void {
        this.forEachEntity(entityIds, entityId => this.entityState.setVisible(entityId, visible));
        this.geometryManager.forceStateUpdate(entityIds);
    }

    setPickPriority(entityIds: number[], pickPriority: TrimbimPickPriority): void {
        this.forEachEntity(entityIds, entityId => this.entityState.setPickPriority(entityId, pickPriority));
    }

    getEntitiesLength(): number {
        return this.model.entities().entitiesLength();
    }

    getEntities(entityIds?: number[]): Entity[] {
        return this.queryManager.getEntitiesFromIds(entityIds);
    }

    getProducts(entityIds: number[]): Product[] {
        const products = new Array<Product>(entityIds.length);
        for (let i = 0; i < entityIds.length; i++) {
            products[i] = this.getEntityProduct(entityIds[i]);
        }
        return products;
    }

    getLayers(): string[] {
        return this.layerManager.getLayers();
    }

    findLayersByEntities(entityIds: number[]): string[] {
        entityIds = entityIds.concat(this.hierarchyManager.getChildren(entityIds, true));
        return this.layerManager.findLayersByEntities(entityIds);
    }

    getLayerVisibility(layer: string): boolean {
        return this.layerManager.getLayerVisibility(layer);
    }

    setLayerVisibility(layer: string, visible: boolean): void {
        this.layerManager.setLayerVisibility(layer, visible);
        this.geometryManager.forceUpdate();
    }

    getEntityParentId(entityId: number, hierarchyType: HierarchyType): number {
        if (hierarchyType === undefined) return entityId;

        const parentId = this.queryManager.getParents([entityId], hierarchyType)[0];
        return parentId !== undefined ? parentId : entityId;
    }

    getEntity(entityId: number): Entity {
        return this.queryManager.getEntity(entityId);
    }

    getEntityProduct(entityId: number): Product {
        return this.queryManager.getProduct(this.queryManager.getProductId(entityId));
    }

    getProperties(entityId: number): PropertySet[] {
        return this.queryManager.getProperties(entityId);
    }

    getXRefs(): DwgXref[] {
        return this.queryManager.getXRefs();
    }

    getGridTags(entityId: number): string[] {
        const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
        const tags: string[] = [];
        for (const instanceId of instanceIds) {
            tags.push(...this.geometryManager.getGridTags(instanceId));
        }
        return tags;
    }

    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): void {
        return this.queryManager.aggregateProperties(entityIds, aggregations);
    }

    findEntitiesByClass(entityClass: string): number[] | Promise<number[]> {
        return this.queryManager.findByClass(entityClass);
    }

    findEntitiesByProperty(nameMatch: string | RegExp, valueMatch: string | RegExp | number): number[] {
        return this.queryManager.findByProperty(nameMatch, valueMatch);
    }

    findEntitiesByGeometryType(geometryType: TrimbimGeometryType): number[] {
        return this.queryManager.findByGeometryType(geometryType);
    }

    findEntitiesByLayer(layerName: string): number[] {
        return this.queryManager.findEntitiesByLayer(this.layerManager.getLayerIndex(layerName));
    }

    setCamera(camera: WorkerCamera): void {
        this.camera = camera;
        this.geometryManager.setCamera(camera);
    }

    getBoundingBox(): Box3 {
        return this.boundingBoxManager.modelBoundingBox;
    }

    getEntitiesBoundingBox(entityIds: number[]): Box3 {
        const box = new Box3();
        this.queryManager.getAABBFromIds(entityIds, box);
        return box;
    }

    resetCustomMaterials(entityIds: number[]): void {
        if (entityIds) {
            for (const entityId of entityIds)
                this.entityState.setCustomMaterialId(entityId, 0)
        }
        else
            this.entityState.resetMaterialIds();
        this.geometryManager.forceUpdate();
    }

    clearSelection(): void {
        this.entityState.clearSelection();
        this.geometryManager.forceUpdate();
    }

    resetVisibility(): void {
        this.entityState.resetVisibility();
        this.geometryManager.forceUpdate();
    }

    resetPickPriority(): void {
        this.entityState.resetPickPriority();
    }

    getPropertySetNames(): string[] {
        return this.queryManager.getPropertySetNames();
    }

    getPropertyDefinitions(propertySetName: string): PropertyDefinition[] {
        return this.queryManager.getPropertyDefinitions(propertySetName);
    }

    getPropertyValues(propertyName: string): Array<string | number | Long> {
        return this.queryManager.getPropertyValues(propertyName);
    }

    guidsToEntityIds(guids: string[]): number[] {
        return this.queryManager.getEntityIdsFromGuids(guids);
    }

    getVisibleEntityIds(visible: boolean, hierarchical?: boolean): number[] {
        const filter = hierarchical ?
            (entityId: number) => this.entityState.isVisibleByHierarchy(entityId) === visible :
            (entityId: number) => this.entityState.isVisible(entityId) === visible;
        return this.getEntityIdsByState(filter);
    }

    getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority, hierarchical?: boolean): number[] {
        const filter = hierarchical ?
            (entityId: number) => this.entityState.getPickPriorityByHierarchy(entityId) === pickPriority :
            (entityId: number) => this.entityState.getPickPriority(entityId) === pickPriority;
        return this.getEntityIdsByState(filter);
    }

    private getEntityIdsByState(filter: (entityId: number) => boolean): number[] {
        const result: number[] = [];
        for (let entityId = 0, len = this.model.entities().entitiesLength(); entityId < len; entityId++) {
            if (filter(entityId)) result.push(entityId);
        }
        return result;
    }

    setEntityTransform(entityId: number, transform: Matrix4): void {
        this.geometryManager.setEntityTransform(entityId, transform);
    }

    getBuffer(): ArrayBuffer {
        return this.model.bb.bytes().buffer;
    }

    dispose(): void {
        this.geometryManager.dispose();
    }
}
