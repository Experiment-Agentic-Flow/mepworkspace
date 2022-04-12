var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _TrimbimModel_instances, _TrimbimModel_updateGeometry, _TrimbimModel_handleError, _TrimbimModel_restoreColors;
import { Model } from "@technology/webgl-viewer/dist/esnext/Model";
import { Box3, Color, Frustum, Matrix4, Ray, Vector3 } from "three";
import { UUID } from "../UUID";
import { IdentifierType } from "../common";
import { FrustumHelper } from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
export class TrimbimModel extends Model {
    constructor(name, _api, _modelBuilder, _clipPlaneTool, _settings, _messenger, _trimbimModels) {
        super(name);
        this._api = _api;
        this._modelBuilder = _modelBuilder;
        this._clipPlaneTool = _clipPlaneTool;
        this._settings = _settings;
        this._messenger = _messenger;
        this._trimbimModels = _trimbimModels;
        _TrimbimModel_instances.add(this);
        this._batches = new Map();
        this._updatingGeometry = false;
        this.isSelectable = true;
        this.transformedRay = new Ray();
        this.transformedFrustum = new Frustum();
        this._clipping = true;
        this.updateCamera = (() => {
            const position = new Vector3();
            return async () => {
                if (this.pauseGeometryUpdate)
                    return;
                this._updatingGeometry = true;
                // nuke all unprocessed "update finished" actions, as we are triggering a new geometry update sequence
                this._modelBuilder.removePendingUpdateFinishedAction(this.name);
                this._inverseTransform.copy(this.matrixWorld).invert();
                if (this._api.camera.orthoLodPosition)
                    position.copy(this._api.camera.orthoLodPosition); // Ortho mode specific lod calculation
                else
                    position.copy(this._api.camera.position);
                // Recommended gpu memory usage. 200 bytes per pixel calculated using Google Maps technique for 2560x1440x1GB optimal usage
                // Check for details https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#Estimate_a_per-pixel_VRAM_Budget
                // Note: this is geometry memory only, textures are not taken into account
                const gpuMemoryUsage = this._settings.gpuMemoryUsage !== undefined ? this._settings.gpuMemoryUsage :
                    screen.width * screen.height * window.devicePixelRatio * window.devicePixelRatio * 200;
                const message = {
                    type: 8 /* CAMERA_UPDATE */,
                    modelId: this.name,
                    camera: {
                        frustum: FrustumHelper.transformFrustum(this._api.camera.frustum, this._inverseTransform),
                        position: position.applyMatrix4(this._inverseTransform),
                        fieldOfView: this._api.camera.fov,
                        resolution: Math.max(this._api.renderingManager.clientWidth, this._api.renderingManager.clientHeight),
                        xr: this._api.renderingManager.xr.isStarted,
                        trimbimSettings: Object.assign({ gpuMemoryUsage: gpuMemoryUsage }, this._settings),
                        clipPlanes: this._clipping ? this._clipPlaneTool.getClipPlanes().map(p => p.plane.clone().applyMatrix4(this._inverseTransform)) : undefined
                    }
                };
                await this._messenger.request(message);
            };
        })();
        this.pickOnLineBusy = false;
        this._inverseTransform = new Matrix4();
    }
    get pauseGeometryUpdate() {
        return !!this._pauseGeometryUpdate;
    }
    set pauseGeometryUpdate(value) {
        const oldVal = this._pauseGeometryUpdate;
        this._pauseGeometryUpdate = value;
        if (oldVal && !value)
            this.updateCamera();
    }
    async load(buffer, editing) {
        await this._loadFromBuffer(this.name, buffer, editing);
        this._loaded = true;
        this._updatingGeometry = true;
    }
    isLoading() {
        return !this._loaded || this._updatingGeometry || this._modelBuilder.isProcessingQueue();
    }
    set clipping(clipping) {
        this._clipping = clipping;
        this._modelBuilder.setModelClipping(this.modelId, clipping);
        this._api.camera.callListeners();
    }
    async getLayers() {
        return await this._messenger.call(this.modelId, "getLayers", arguments);
    }
    async findLayersByEntities(entityIds) {
        return await this._messenger.call(this.modelId, "findLayersByEntities", arguments);
    }
    async setLayerVisibility(layerName, visible) {
        await this._messenger.call(this.modelId, "setLayerVisibility", arguments);
    }
    async getLayerVisibility(layerName) {
        return await this._messenger.call(this.modelId, "getLayerVisibility", arguments);
    }
    transform(matrix) {
        super.transform(matrix);
        this._api.renderingManager.redraw();
        this.updateCamera();
    }
    async getBoundingBox(entityIds) {
        if (!entityIds)
            return super.getModelBoundingBox();
        const request = {
            type: 9 /* GET_BOUNDINGBOXES */,
            modelId: this.name,
            entityIdGroups: [entityIds]
        };
        const box = (await this._messenger.request(request)).boundingBoxes[0];
        return new Box3().copy(box).applyMatrix4(this.matrixWorld);
    }
    expandBoundingBox(object) {
        this.boundingBox.value.expandByObject(object);
        this.boundingBox.next(this.boundingBox.value);
    }
    async getBoundingBoxes(entityIds) {
        const boxes = await this.getUntransformedBoundingBoxes(entityIds);
        for (const box of boxes)
            box.applyMatrix4(this.matrixWorld);
        return boxes;
    }
    async getUntransformedBoundingBoxes(entityIds) {
        const message = {
            type: 9 /* GET_BOUNDINGBOXES */,
            modelId: this.name,
            entityIdGroups: entityIds ? entityIds.map(id => [id]) : undefined
        };
        const boxes = (await this._messenger.request(message)).boundingBoxes;
        return boxes.map(b => new Box3().copy(b));
    }
    onGeometryUpdateFinished() {
        this._updatingGeometry = false;
    }
    async setSelection(entityIds) {
        return await this._messenger.call(this.modelId, "setSelection", arguments);
    }
    toIntersection(hit, childrenEntityIds, caster) {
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
        };
    }
    createPickMessage(caster) {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;
        this._inverseTransform.copy(this.matrixWorld).invert();
        const message = { type: 10 /* PICK */, navigation: caster.navigation };
        message.modelId = this.name;
        if (caster.ray) {
            this.transformedRay.copy(caster.ray).applyMatrix4(this._inverseTransform);
            message.ray = this.transformedRay;
        }
        FrustumHelper.transformFrustum(caster.frustum, this._inverseTransform, this.transformedFrustum);
        message.frustum = this.transformedFrustum;
        return message;
    }
    async pick(caster) {
        const message = this.createPickMessage(caster);
        if (!message)
            return;
        const response = await this._messenger.request(message);
        if (response.hits && response.hits.length) {
            // only single hit is returned for non-snapped pick
            return this.toIntersection(response.hits[0], response.childrenEntityIds, caster);
        }
    }
    async pickSnapped(caster, snapTypes) {
        const message = this.createPickMessage(caster);
        if (!message)
            return;
        message.snapTypes = snapTypes;
        const response = await this._messenger.request(message);
        if (response.hits) {
            return response.hits.map(h => this.toIntersection(h, response.childrenEntityIds, caster));
        }
    }
    async pickOnLine(entityId, ray) {
        if (this.pickOnLineBusy)
            return;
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
    async areaPick(caster, containedOnly) {
        delete caster.ray; // only frustum should be included
        const message = this.createPickMessage(caster);
        if (!message)
            return;
        message.frustumPickContainedOnly = containedOnly;
        const response = await this._messenger.request(message);
        return {
            id: response.childrenEntityIds && response.childrenEntityIds.length > 0 ? response.childrenEntityIds[0] : null,
            childrenIds: response.childrenEntityIds,
            object: this,
            model: this
        };
    }
    setHoveredFromEvent(event) {
        this.setHovered(event ? [event.intersection.id] : []);
    }
    async setHovered(entityIds) {
        return await this._messenger.call(this.modelId, "setHovered", arguments);
    }
    async setVisibility(entityIds, visible) {
        return await this._messenger.call(this.modelId, "setVisibility", arguments);
    }
    async getVisibleEntityIds(visible, hierarchical) {
        return await this._messenger.call(this.modelId, "getVisibleEntityIds", arguments);
    }
    async resetVisibility() {
        return await this._messenger.call(this.modelId, "resetVisibility", arguments);
    }
    async setCustomMaterial(entityIds, customMaterial) {
        await this._messenger.call(this.modelId, "setCustomMaterial", arguments);
    }
    async resetCustomMaterials(entityIds) {
        await this._messenger.call(this.modelId, "resetCustomMaterials", arguments);
    }
    async getCustomMaterials(entityIds) {
        const materials = await this._messenger.call(this.modelId, "getCustomMaterials", arguments);
        __classPrivateFieldGet(this, _TrimbimModel_instances, "m", _TrimbimModel_restoreColors).call(this, materials);
        return materials;
    }
    async getCustomMaterialEntityIds() {
        return await this._messenger.call(this.modelId, "getCustomMaterialEntityIds", arguments);
    }
    async setPickPriority(entityIds, pickPriority) {
        return await this._messenger.call(this.modelId, "setPickPriority", arguments);
    }
    async resetPickPriority() {
        return await this._messenger.call(this.modelId, "resetPickPriority", arguments);
    }
    async getEntityIdsByPickPriority(pickPriority, hierarchical) {
        return await this._messenger.call(this.modelId, "getEntityIdsByPickPriority", arguments);
    }
    async getHierarchyRoots(hierarchyType) {
        return await this._messenger.call(this.modelId, "getHierarchyRoots", arguments);
    }
    async getHierarchyOrphans(entityIds, hierarchyType) {
        return await this._messenger.call(this.modelId, "getHierarchyOrphans", arguments);
    }
    async getEntityIdsWithGeometry() {
        return await this._messenger.call(this.modelId, "getEntityIdsWithGeometry", arguments);
    }
    /**
     * Retreives hierarchy parents of given children
     * @param entityIds - child ids
     * @param hierarchyType - limit parents to this hierarchy type
     * @param recursive, (default false) if false only direct parents are returned, otherwise returns all parents up to hierarchy roots
     * @param containedOnly, (default false) if false the parent will be returned when atleast one child is given in entityIds, otherwise parent is returned only when all its children are
     */
    async getHierarchyParents(entityIds, hierarchyType, recursive, containedOnly) {
        return await this._messenger.call(this.modelId, "getHierarchyParents", arguments);
    }
    /**
     * Retreives hierarchy children of given parents
     * @param entityIds - parents ids
     * @param recursive, (default false) if false only direct children are returned, otherwise returns tho whole tree or children
     */
    async getHierarchyChildren(entityIds, recursive) {
        return await this._messenger.call(this.modelId, "getHierarchyChildren", arguments);
    }
    guidsToEntityIds(guids) {
        const request = {
            type: 14 /* GUIDS_TO_ENTITYIDS */,
            modelId: this.name,
            guids: guids
        };
        return this._messenger.request(request).then(message => {
            return message.entityIds;
        });
    }
    getPropertySetNames() {
        const request = {
            type: 11 /* PROPERTY_GETSETNAMES */,
            modelId: this.name,
        };
        return this._messenger.request(request).then(message => {
            return message.names;
        });
    }
    getPropertyDefinitions(setName) {
        const request = {
            type: 12 /* PROPERTY_GETPROPERTYDEFINITIONS */,
            modelId: this.name,
            setName
        };
        return this._messenger.request(request).then(message => {
            return message.properties;
        });
    }
    getPropertyValues(propertyName) {
        const request = {
            type: 13 /* PROPERTY_GETPROPERTYVALUES */,
            modelId: this.name,
            propertyName
        };
        return this._messenger.request(request).then(message => {
            return message.properties;
        });
    }
    async aggregateProperties(entityIds, aggregations) {
        const message = {
            type: 15 /* AGGREGATE_PROPERTIES */,
            modelId: this.name,
            entityIds: entityIds,
            aggregations: aggregations
        };
        return (await this._messenger.request(message)).aggregations;
    }
    async getEntitiesLength() {
        return await this._messenger.call(this.modelId, "getEntitiesLength", arguments);
    }
    async getEntities(entityIds) {
        const entities = await this._messenger.call(this.modelId, "getEntities", arguments);
        for (const entity of entities) {
            if (entity.identifierType === IdentifierType.Guid)
                entity.identifier = new UUID({ data: entity.identifier.data });
        }
        return entities;
    }
    async getProducts(entityIds) {
        return await this._messenger.call(this.modelId, "getProducts", arguments);
    }
    async getProperties(entityId) {
        return await this._messenger.call(this.modelId, "getProperties", arguments);
    }
    async getXRefs() {
        return await this._messenger.call(this.modelId, "getXRefs", arguments);
    }
    async getGridTags(entityId) {
        return await this._messenger.call(this.modelId, "getGridTags", arguments);
    }
    async findEntitiesByProperty(propertyName, propertyValue) {
        return await this._messenger.call(this.modelId, "findEntitiesByProperty", arguments);
    }
    async findEntitiesByGeometryType(geometryType) {
        return await this._messenger.call(this.modelId, "findEntitiesByGeometryType", arguments);
    }
    async findEntitiesByClass(entityClass) {
        return await this._messenger.call(this.modelId, "findEntitiesByClass", arguments);
    }
    async findEntitiesByLayer(layerName) {
        return await this._messenger.call(this.modelId, "findEntitiesByLayer", arguments);
    }
    async processMessage(message) {
        switch (message.type) {
            case 2 /* UPDATE_GEOMETRY */:
                __classPrivateFieldGet(this, _TrimbimModel_instances, "m", _TrimbimModel_updateGeometry).call(this, message);
                break;
            case 5 /* ADD_MATERIAL */:
                this.addMaterial(message);
                break;
            case 3 /* ADD_TEXTURE */:
                await this.addTexture(message);
                break;
            case 4 /* ADD_TEXT_TEXTURES */:
                this.addTextTextures(message);
                break;
            case 1 /* ERROR */:
                __classPrivateFieldGet(this, _TrimbimModel_instances, "m", _TrimbimModel_handleError).call(this, message);
                break;
        }
    }
    addMaterial(message) {
        __classPrivateFieldGet(this, _TrimbimModel_instances, "m", _TrimbimModel_restoreColors).call(this, message.materials);
        this._modelBuilder.addMaterials(message.modelId, message.materials);
        // avoid sending back
        message.materials = undefined;
    }
    async addTexture(message) {
        await this._modelBuilder.addTexture(message);
    }
    addTextTextures(message) {
        this._modelBuilder.addTextTextures(message);
    }
    async _loadFromBuffer(name, buffer, editing) {
        const geometry = {
            type: 6 /* LOAD */,
            modelId: name,
            buffer: buffer,
            editing: editing
        };
        const response = await this._messenger.request(geometry, [geometry.buffer]);
        this.boundingBox.value.min.copy(response.boundingBox.min);
        this.boundingBox.value.max.copy(response.boundingBox.max);
        this.boundingBox.next(this.boundingBox.value);
    }
    async clearSelection() {
        await this._messenger.call(this.modelId, "clearSelection", arguments);
    }
    async setEntityTransform(entityId, transform) {
        return await this._messenger.call(this.modelId, "setEntityTransform", arguments);
    }
    /**
     * Creates a copy of model file buffer, including modifications
     */
    async getBuffer() {
        return await this._messenger.call(this.modelId, "getBuffer", arguments);
    }
    async dispose() {
        this._trimbimModels.delete(this.name);
        this._loaded = false;
        await this._messenger.request({ type: 7 /* UNLOAD */, modelId: this.name });
        for (const [batchId, batch] of this._batches)
            this._modelBuilder.removeBatchObject(this, batchId, batch);
        this._modelBuilder.disposeMaterials(this.name);
    }
}
_TrimbimModel_instances = new WeakSet(), _TrimbimModel_updateGeometry = function _TrimbimModel_updateGeometry(message) {
    this._modelBuilder.addToQueue(message.actions);
    // avoid sending back
    message.actions = undefined;
}, _TrimbimModel_handleError = function _TrimbimModel_handleError(message) {
    this._api.eventDispatcher.error(message.modelId, message.errorMessage, message.stackTrace);
}, _TrimbimModel_restoreColors = function _TrimbimModel_restoreColors(materials) {
    // restore color objects, reduced by thread messaging
    for (const m of materials) {
        if (m && m.color && !m.color.isColor)
            m.color = new Color(m.color.r, m.color.g, m.color.b);
    }
};
//# sourceMappingURL=TrimbimModel.js.map