import {
    GeometryObject3D,
    HoverableModel,
    Model,
    SelectableModel,
    SnappedPickableModel
} from "@technology/webgl-viewer/dist/esnext/Model";
import {
    AggregatePropertiesMessage, ErrorMessage,
    ICameraUpdateMessage,
    IGetBoundingBoxesMessage,
    IGetPropertyDefinitionsMessage,
    IGetPropertySetNamesMessage,
    IGetPropertyValuesMessage,
    IGuidsToEntityIdsMessage,
    ILoadMessage, IMessage,
    IPickMessage,
    ITextTextureMessage,
    ITextureMessage,
    ITrimbimMaterialsMessage,
    MessageType,
    UpdateGeometryMessage
} from "../GeometryEngine/WorkerMessages";
import {Api} from "@technology/webgl-viewer/dist/esnext/Api";
import {Box3, Color, Frustum, Matrix4, Object3D, Ray, Vector3} from "three";
import {IIntersection} from "@technology/webgl-viewer/dist/esnext/Picker/IIntersection";
import {UUID} from "../UUID";
import {Caster} from "@technology/webgl-viewer/dist/esnext/Picker/Caster";
import {TrimbimWorkerMessenger} from "../GeometryEngine/TrimbimWorkerMessenger";
import {
    DwgXref,
    Entity,
    HierarchyType,
    IdentifierType,
    IMetaMaterial,
    Product,
    PropertyAggregation,
    PropertyDefinition,
    PropertySet,
    TrimbimGeometryType,
    TrimbimPickPriority,
    TrimbimSettings,
    WorkerCamera
} from "../common";

import {ModelBuilder} from "./ModelBuilder";
import {PointerInput} from "@technology/webgl-viewer/dist/esnext/InputHandler";
import {Long} from "flatbuffers";
import {ClipPlaneTool} from "../Tools/ClipPlaneTool";
import {Hit} from "../GeometryEngine/HitPoint";
import {TrimbimWorkerProtocol} from "./TrimbimWorkerProtocol";
import {SnapType} from "@technology/webgl-viewer/dist/esnext/common";
import {FrustumHelper} from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";

export class TrimbimModel extends Model implements TrimbimWorkerProtocol, SelectableModel, HoverableModel, SnappedPickableModel {
    private readonly _inverseTransform: Matrix4;

    _batches: Map<string | number, GeometryObject3D> = new Map();

    private _updatingGeometry: boolean = false;
    private _loaded: boolean;

    readonly isSelectable = true;

    private transformedRay = new Ray();
    private transformedFrustum = new Frustum();

    private _clipping = true;
    private _pauseGeometryUpdate: boolean;

    get pauseGeometryUpdate(): boolean {
        return !!this._pauseGeometryUpdate;
    }

    set pauseGeometryUpdate(value: boolean) {
        const oldVal = this._pauseGeometryUpdate;
        this._pauseGeometryUpdate = value;
        if (oldVal && !value) this.updateCamera();
    }

    constructor(
        name: string,
        private _api: Api,
        private _modelBuilder: ModelBuilder,
        private _clipPlaneTool: ClipPlaneTool,
        private _settings: TrimbimSettings,
        protected _messenger: TrimbimWorkerMessenger,
        private _trimbimModels: Map<string, TrimbimModel>
    ) {
        super(name);
        this._inverseTransform = new Matrix4();
    }

    async load(buffer: ArrayBuffer, editing: boolean): Promise<void> {
        await this._loadFromBuffer(this.name, buffer, editing);
        this._loaded = true;
        this._updatingGeometry = true;
    }

    override isLoading(): boolean {
        return !this._loaded || this._updatingGeometry || this._modelBuilder.isProcessingQueue();
    }

    set clipping(clipping: boolean) {
        this._clipping = clipping;
        this._modelBuilder.setModelClipping(this.modelId, clipping);
        this._api.camera.callListeners();
    }

    async getLayers(): Promise<string[]> {
        return await this._messenger.call(this.modelId, "getLayers", arguments);
    }

    async findLayersByEntities(entityIds: number[]): Promise<string[]> {
        return await this._messenger.call(this.modelId, "findLayersByEntities", arguments);
    }

    async setLayerVisibility(layerName: string, visible: boolean): Promise<void> {
        await this._messenger.call(this.modelId, "setLayerVisibility", arguments);
    }

    async getLayerVisibility(layerName: string): Promise<boolean> {
        return await this._messenger.call(this.modelId, "getLayerVisibility", arguments);
    }

    override transform(matrix: Matrix4): void {
        super.transform(matrix);
        this._api.renderingManager.redraw();
        this.updateCamera();
    }

    override async getBoundingBox(entityIds?: number[]): Promise<Box3> {
        if (!entityIds)
            return super.getModelBoundingBox();

        const request: IGetBoundingBoxesMessage = {
            type: MessageType.GET_BOUNDINGBOXES,
            modelId: this.name,
            entityIdGroups: [entityIds]
        };
        const box = (await this._messenger.request(request)).boundingBoxes[0];
        return new Box3().copy(box).applyMatrix4(this.matrixWorld);
    }

    expandBoundingBox(object: Object3D): void {
        this.boundingBox.value.expandByObject(object);
        this.boundingBox.next(this.boundingBox.value);
    }

    async getBoundingBoxes(entityIds?: number[]): Promise<Box3[]> {
        const boxes = await this.getUntransformedBoundingBoxes(entityIds);
        for (const box of boxes)
            box.applyMatrix4(this.matrixWorld);
        return boxes;
    }

    async getUntransformedBoundingBoxes(entityIds?: number[]): Promise<Box3[]> {
        const message: IGetBoundingBoxesMessage = {
            type: MessageType.GET_BOUNDINGBOXES,
            modelId: this.name,
            entityIdGroups: entityIds ? entityIds.map(id => [id]) : undefined
        };
        const boxes = (await this._messenger.request(message)).boundingBoxes;
        return boxes.map(b => new Box3().copy(b));
    }

    updateCamera = (() => {
        const position = new Vector3();

        return async (): Promise<void> => {
            if (this.pauseGeometryUpdate) return;

            this._updatingGeometry = true;
            // nuke all unprocessed "update finished" actions, as we are triggering a new geometry update sequence
            this._modelBuilder.removePendingUpdateFinishedAction(this.name);
            this._inverseTransform.copy(this.matrixWorld).invert();

            if (this._api.camera.orthoLodPosition) position.copy(this._api.camera.orthoLodPosition); // Ortho mode specific lod calculation
            else position.copy(this._api.camera.position);

            // Recommended gpu memory usage. 200 bytes per pixel calculated using Google Maps technique for 2560x1440x1GB optimal usage
            // Check for details https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#Estimate_a_per-pixel_VRAM_Budget
            // Note: this is geometry memory only, textures are not taken into account
            const gpuMemoryUsage = this._settings.gpuMemoryUsage !== undefined ? this._settings.gpuMemoryUsage :
                screen.width * screen.height * window.devicePixelRatio * window.devicePixelRatio * 200;

            const message = {
                type: MessageType.CAMERA_UPDATE,
                modelId: this.name,
                camera: {
                    frustum: FrustumHelper.transformFrustum(this._api.camera.frustum, this._inverseTransform),
                    position: position.applyMatrix4(this._inverseTransform),
                    fieldOfView: this._api.camera.fov,
                    resolution: Math.max(this._api.renderingManager.clientWidth, this._api.renderingManager.clientHeight),
                    xr: this._api.renderingManager.xr.isStarted,
                    trimbimSettings: Object.assign({gpuMemoryUsage: gpuMemoryUsage}, this._settings),
                    clipPlanes: this._clipping ? this._clipPlaneTool.getClipPlanes().map(p => p.plane.clone().applyMatrix4(this._inverseTransform)) : undefined
                } as WorkerCamera
            } as ICameraUpdateMessage;

            await this._messenger.request(message);
        };
    })();

    onGeometryUpdateFinished(): void {
        this._updatingGeometry = false;
    }

    async setSelection(entityIds: number[]): Promise<void> {
        return await this._messenger.call(this.modelId, "setSelection", arguments);
    }

    private toIntersection(hit: Hit, childrenEntityIds: number[], caster: Caster): IIntersection {
        return {
            point: new Vector3().copy(hit.point).applyMatrix4(this.matrixWorld),
            normal: hit.normal ? new Vector3().copy(hit.normal).transformDirection(this.matrixWorld).normalize() : undefined,
            distance: Math.sqrt(hit.cameraDistanceSq),
            distanceToRay: hit.distanceSqToRay !== undefined ? Math.sqrt(hit.distanceSqToRay) : undefined,
            id: hit.entityId,
            childrenIds: childrenEntityIds,
            object: this,
            model: this,
            caster: caster,
            pickPriority: hit.pickPriority,
            snapGeometryType: hit.snapGeometryType,
            snapType: hit.snapType,
            snapLineStart: hit.snapLineStart ? new Vector3().copy(hit.snapLineStart).applyMatrix4(this.matrixWorld) : undefined,
            snapLineEnd: hit.snapLineEnd ? new Vector3().copy(hit.snapLineEnd).applyMatrix4(this.matrixWorld) : undefined,
        } as IIntersection
    }

    private createPickMessage(caster: Caster): IPickMessage {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;

        this._inverseTransform.copy(this.matrixWorld).invert();

        const message = { type: MessageType.PICK, navigation: caster.navigation} as IPickMessage;
        message.modelId = this.name;

        if (caster.ray) {
            this.transformedRay.copy(caster.ray).applyMatrix4(this._inverseTransform);
            (message as IPickMessage).ray = this.transformedRay;
        }
        FrustumHelper.transformFrustum(caster.frustum, this._inverseTransform, this.transformedFrustum);
        message.frustum = this.transformedFrustum;
        return message;
    }

    async pick(caster: Caster): Promise<IIntersection> {
        const message = this.createPickMessage(caster);
        if (!message) return;
        const response = await this._messenger.request(message);
        if (response.hits && response.hits.length) {
            // only single hit is returned for non-snapped pick
            return this.toIntersection(response.hits[0], response.childrenEntityIds, caster);
        }
    }

    async pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]> {
        const message = this.createPickMessage(caster);
        if (!message) return;

        message.snapTypes = snapTypes;
        const response = await this._messenger.request(message);
        if (response.hits) {
            return response.hits.map(h => this.toIntersection(h, response.childrenEntityIds, caster));
        }
    }

    private pickOnLineBusy = false;
    async pickOnLine(entityId: number, ray: Ray): Promise<Hit> {
        if (this.pickOnLineBusy) return;
        this.pickOnLineBusy = true;

        this._inverseTransform.copy(this.matrixWorld).invert();
        ray.applyMatrix4(this._inverseTransform);

        const hit = await this._messenger.call(this.modelId, "pickOnLine", arguments);
        hit.point = new Vector3().copy(hit.point).applyMatrix4(this.matrixWorld);
        hit.snapLineStart = new Vector3().copy(hit.snapLineStart).applyMatrix4(this.matrixWorld);
        hit.snapLineEnd = new Vector3().copy(hit.snapLineEnd).applyMatrix4(this.matrixWorld);

        this.pickOnLineBusy = false;
        return hit;
    }

    async areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection> {
        delete caster.ray; // only frustum should be included
        const message = this.createPickMessage(caster);
        if (!message) return;

        message.frustumPickContainedOnly = containedOnly;
        const response = await this._messenger.request(message);
        return {
            id: response.childrenEntityIds && response.childrenEntityIds.length > 0 ? response.childrenEntityIds[0] : null,
            childrenIds: response.childrenEntityIds,
            object: this,
            model: this
        } as IIntersection;
    }

    setHoveredFromEvent(event: PointerInput): void {
        this.setHovered(event ? [event.intersection.id] : []);
    }

    async setHovered(entityIds: number[]): Promise<void> {
        return await this._messenger.call(this.modelId, "setHovered", arguments);
    }

    async setVisibility(entityIds: number[], visible: boolean): Promise<void> {
        return await this._messenger.call(this.modelId, "setVisibility", arguments);
    }

    async getVisibleEntityIds(visible: boolean, hierarchical?: boolean): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getVisibleEntityIds", arguments);
    }

    async resetVisibility(): Promise<void> {
        return await this._messenger.call(this.modelId, "resetVisibility", arguments);
    }

    async setCustomMaterial(entityIds: number[], customMaterial: IMetaMaterial): Promise<void> {
        await this._messenger.call(this.modelId, "setCustomMaterial", arguments);
    }

    async resetCustomMaterials(entityIds?: number[]): Promise<void> {
        await this._messenger.call(this.modelId, "resetCustomMaterials", arguments);
    }

    async getCustomMaterials(entityIds?: number[]): Promise<IMetaMaterial[]> {
        const materials = await this._messenger.call(this.modelId, "getCustomMaterials", arguments);
        this.#restoreColors(materials);
        return materials;
    }

    async getCustomMaterialEntityIds(): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getCustomMaterialEntityIds", arguments);
    }

    async setPickPriority(entityIds: number[], pickPriority: TrimbimPickPriority): Promise<void> {
        return await this._messenger.call(this.modelId, "setPickPriority", arguments);
    }

    async resetPickPriority(): Promise<void> {
        return await this._messenger.call(this.modelId, "resetPickPriority", arguments);
    }

    async getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority, hierarchical?: boolean): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getEntityIdsByPickPriority", arguments);
    }

    async getHierarchyRoots(hierarchyType?: HierarchyType): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getHierarchyRoots", arguments);
    }

    async getHierarchyOrphans(entityIds: number[], hierarchyType?: HierarchyType): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getHierarchyOrphans", arguments);
    }

    async getEntityIdsWithGeometry(): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getEntityIdsWithGeometry", arguments);
    }

    /**
     * Retreives hierarchy parents of given children
     * @param entityIds - child ids
     * @param hierarchyType - limit parents to this hierarchy type
     * @param recursive, (default false) if false only direct parents are returned, otherwise returns all parents up to hierarchy roots
     * @param containedOnly, (default false) if false the parent will be returned when atleast one child is given in entityIds, otherwise parent is returned only when all its children are
     */
    async getHierarchyParents(entityIds: number[], hierarchyType?: HierarchyType, recursive?: boolean, containedOnly?: boolean): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getHierarchyParents", arguments);
    }

    /**
     * Retreives hierarchy children of given parents
     * @param entityIds - parents ids
     * @param recursive, (default false) if false only direct children are returned, otherwise returns tho whole tree or children
     */
    async getHierarchyChildren(entityIds: number[], recursive?: boolean): Promise<number[]> {
        return await this._messenger.call(this.modelId, "getHierarchyChildren", arguments);
    }

    guidsToEntityIds(guids: string[]): Promise<number[]> {
        const request: IGuidsToEntityIdsMessage = {
            type: MessageType.GUIDS_TO_ENTITYIDS,
            modelId: this.name,
            guids: guids
        };

        return this._messenger.request(request).then(message => {
            return message.entityIds;
        });
    }

    getPropertySetNames(): Promise<string[]> {
        const request: IGetPropertySetNamesMessage = {
            type: MessageType.PROPERTY_GETSETNAMES,
            modelId: this.name,
        };

        return this._messenger.request(request).then(message => {
            return <string[]>(<IGetPropertySetNamesMessage>message).names;
        });
    }

    getPropertyDefinitions(setName: string): Promise<PropertyDefinition[]> {
        const request: IGetPropertyDefinitionsMessage = {
            type: MessageType.PROPERTY_GETPROPERTYDEFINITIONS,
            modelId: this.name,
            setName
        };

        return this._messenger.request(request).then(message => {
            return <PropertyDefinition[]>(<IGetPropertyDefinitionsMessage>message).properties;
        });
    }

    getPropertyValues(propertyName: string): Promise<Array<string | number | Long>> {
        const request: IGetPropertyValuesMessage = {
            type: MessageType.PROPERTY_GETPROPERTYVALUES,
            modelId: this.name,
            propertyName
        };

        return this._messenger.request(request).then(message => {
            return (<IGetPropertyValuesMessage>message).properties;
        });
    }

    async aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): Promise<PropertyAggregation[]> {
        const message = {
            type: MessageType.AGGREGATE_PROPERTIES,
            modelId: this.name,
            entityIds: entityIds,
            aggregations: aggregations
        } as AggregatePropertiesMessage;
        return (await this._messenger.request(message)).aggregations;
    }

    async getEntitiesLength(): Promise<number> {
        return await this._messenger.call(this.modelId, "getEntitiesLength", arguments);
    }

    async getEntities(entityIds?: number[]): Promise<Entity[]> {
        const entities = await this._messenger.call(this.modelId, "getEntities", arguments);
        for (const entity of entities) {
            if (entity.identifierType === IdentifierType.Guid)
                entity.identifier = new UUID({ data: (entity.identifier as any).data });
        }
        return entities;
    }

    async getProducts(entityIds: number[]): Promise<Product[]> {
        return await this._messenger.call(this.modelId, "getProducts", arguments);
    }

    async getProperties(entityId: number): Promise<PropertySet[]> {
        return await this._messenger.call(this.modelId, "getProperties", arguments);
    }

    async getXRefs(): Promise<DwgXref[]> {
        return await this._messenger.call(this.modelId, "getXRefs", arguments);
    }

    async getGridTags(entityId: number): Promise<string[]> {
        return await this._messenger.call(this.modelId, "getGridTags", arguments);
    }

    async findEntitiesByProperty(propertyName: string | RegExp, propertyValue: string | RegExp | number): Promise<number[]> {
        return await this._messenger.call(this.modelId, "findEntitiesByProperty", arguments);
    }

    async findEntitiesByGeometryType(geometryType: TrimbimGeometryType): Promise<number[]> {
        return await this._messenger.call(this.modelId, "findEntitiesByGeometryType", arguments);
    }

    async findEntitiesByClass(entityClass: string): Promise<number[]> {
        return await this._messenger.call(this.modelId, "findEntitiesByClass", arguments);
    }

    async findEntitiesByLayer(layerName: string): Promise<number[]> {
        return await this._messenger.call(this.modelId, "findEntitiesByLayer", arguments);
    }

    async processMessage(message: IMessage): Promise<void> {
        switch (message.type) {
            case MessageType.UPDATE_GEOMETRY: this.#updateGeometry(message as UpdateGeometryMessage); break;
            case MessageType.ADD_MATERIAL: this.addMaterial(message as ITrimbimMaterialsMessage); break;
            case MessageType.ADD_TEXTURE: await this.addTexture(message as ITextureMessage); break;
            case MessageType.ADD_TEXT_TEXTURES: this.addTextTextures(message as ITextTextureMessage); break;
            case MessageType.ERROR: this.#handleError(message as ErrorMessage); break;
        }
    }

    #updateGeometry(message: UpdateGeometryMessage): void {
        this._modelBuilder.addToQueue(message.actions);

        // avoid sending back
        message.actions = undefined;
    }

    addMaterial(message: ITrimbimMaterialsMessage): void {
        this.#restoreColors(message.materials);
        this._modelBuilder.addMaterials(message.modelId, message.materials);

        // avoid sending back
        message.materials = undefined;
    }

    async addTexture(message: ITextureMessage): Promise<void> {
        await this._modelBuilder.addTexture(message);
    }

    addTextTextures(message: ITextTextureMessage): void {
        this._modelBuilder.addTextTextures(message);
    }

    #handleError(message: ErrorMessage): void {
        this._api.eventDispatcher.error(message.modelId, message.errorMessage, message.stackTrace);
    }

    #restoreColors(materials: IMetaMaterial[]): void {
        // restore color objects, reduced by thread messaging
        for (const m of materials) {
            if (m && m.color && !m.color.isColor)
                m.color = new Color(m.color.r, m.color.g, m.color.b);
        }
    }

    private async _loadFromBuffer(name: string, buffer: ArrayBuffer, editing: boolean): Promise<void> {
        const geometry = {
            type: MessageType.LOAD,
            modelId: name,
            buffer: buffer,
            editing: editing
        } as ILoadMessage;

        const response = await this._messenger.request(geometry, [geometry.buffer]);

        this.boundingBox.value.min.copy(response.boundingBox.min);
        this.boundingBox.value.max.copy(response.boundingBox.max);
        this.boundingBox.next(this.boundingBox.value);
    }

    async clearSelection(): Promise<void> {
        await this._messenger.call(this.modelId, "clearSelection", arguments);
    }

    async setEntityTransform(entityId: number, transform: Matrix4): Promise<void> {
        return await this._messenger.call(this.modelId, "setEntityTransform", arguments);
    }

    /**
     * Creates a copy of model file buffer, including modifications
     */
    async getBuffer(): Promise<ArrayBuffer> {
        return await this._messenger.call(this.modelId, "getBuffer", arguments);
    }

    override async dispose(): Promise<void> {
        this._trimbimModels.delete(this.name);

        this._loaded = false;
        await this._messenger.request({ type: MessageType.UNLOAD, modelId: this.name });

        for (const [batchId, batch] of this._batches)
            this._modelBuilder.removeBatchObject(this, batchId, batch);
        this._modelBuilder.disposeMaterials(this.name);
    }
}
