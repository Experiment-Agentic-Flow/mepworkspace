import { Model } from "@technology/web3d/dist/esnext/Model.js";
import { Box3, Color, Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
import { UUID } from "../UUID.js";
import { IdentifierType } from "../public-interfaces.js";
import { FrustumHelper } from "@technology/web3d/dist/esnext/Helpers/FrustumHelper.js";
import { iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { calculateGpuMemoryCacheSize } from "@technology/web3d/dist/esnext/Helpers/caching.js";
export class TrimbimModel extends Model {
    isSelectable = true;
    isCollidable = true;
    #batches = new Map();
    #inverseTransform = new Matrix4();
    #transformedRay = new Ray();
    #transformedFrustum = new Frustum();
    #layers;
    #updatingGeometry = false;
    #loaded;
    #clipping = true;
    #pauseGeometryUpdate;
    #api;
    #modelBuilder;
    #settings;
    #messenger;
    #trimbimModels;
    #hasSharedArray = false;
    #collisionArray;
    get pauseGeometryUpdate() {
        return !!this.#pauseGeometryUpdate;
    }
    set pauseGeometryUpdate(value) {
        const oldVal = this.#pauseGeometryUpdate;
        this.#pauseGeometryUpdate = value;
        if (oldVal && !value)
            this.updateCamera();
    }
    constructor(name, api, modelBuilder, settings, messenger, trimbimModels) {
        super(name);
        this.#api = api;
        this.#modelBuilder = modelBuilder;
        this.#settings = settings;
        this.#messenger = messenger;
        this.#trimbimModels = trimbimModels;
    }
    async load(buffer, loadOptions) {
        await this.#loadFromBuffer(this.modelId, buffer, loadOptions);
        this.#loaded = true;
        this.#updatingGeometry = true;
    }
    isLoading() {
        return !this.#loaded || this.#updatingGeometry || this.#modelBuilder.isProcessingQueue();
    }
    set clipping(clipping) {
        this.#clipping = clipping;
        this.#modelBuilder.setModelClipping(this.modelId, clipping);
        this.#api.camera.callListeners();
    }
    async getLayers() {
        if (!this.#layers)
            this.#layers = await this.#messenger.call(this.modelId, "getLayers", arguments);
        return this.#layers;
    }
    async findEntityLayers(entityIds) {
        return await this.#messenger.call(this.modelId, "findEntityLayers", arguments);
    }
    async setLayerVisibilities(layerIds, visible) {
        await this.#messenger.call(this.modelId, "setLayerVisibilities", arguments);
    }
    async getLayerVisibilities(layerIds) {
        return await this.#messenger.call(this.modelId, "getLayerVisibilities", arguments);
    }
    /**
     * This method has memory and performance issues
     * @deprecated use findEntityLayers instead
     */
    async findLayersByEntities(entityIds) {
        return await this.#messenger.call(this.modelId, "findLayersByEntities", arguments);
    }
    /**
     * This method has memory and performance issues
     * @deprecated use setLayerVisibilities instead
     */
    async setLayerVisibility(layerName, visible) {
        await this.#messenger.call(this.modelId, "setLayerVisibility", arguments);
    }
    /**
     * This method has memory and performance issues
     * @deprecated use getLayerVisibilities instead
     */
    async getLayerVisibility(layerName) {
        return await this.#messenger.call(this.modelId, "getLayerVisibility", arguments);
    }
    transform(matrix) {
        super.transform(matrix);
        this.#api.renderingManager.redraw();
        this.updateCamera();
    }
    async getBoundingBox(entityIds) {
        if (!entityIds)
            return super.getModelBoundingBox();
        const request = {
            type: 9 /* MessageType.GET_BOUNDINGBOXES */,
            modelId: this.modelId,
            entityIdGroups: [entityIds]
        };
        const box = (await this.#messenger.request(request)).boundingBoxes[0];
        return new Box3().copy(box).applyMatrix4(this.root.matrixWorld);
    }
    expandBoundingBox(object) {
        this.boundingBox.value.expandByObject(object);
        this.boundingBox.next(this.boundingBox.value);
    }
    async getBoundingBoxes(entityIds) {
        const boxes = await this.getUntransformedBoundingBoxes(entityIds);
        for (const box of boxes)
            box.applyMatrix4(this.root.matrixWorld);
        return boxes;
    }
    /**
     * @deprecated use getBoundingBoxesForConnectIdentifier for identifier calculations, or getBoundingBoxes for everything else
     */
    async getUntransformedBoundingBoxes(entityIds) {
        const message = {
            type: 9 /* MessageType.GET_BOUNDINGBOXES */,
            modelId: this.modelId,
            entityIdGroups: entityIds ? entityIds.map(id => [id]) : undefined
        };
        const boxes = (await this.#messenger.request(message)).boundingBoxes;
        return boxes.map(b => new Box3().copy(b));
    }
    async getBoundingBoxesForConnectIdentifier(entityIds) {
        return await this.#messenger.call(this.modelId, "getBoundingBoxesForConnectIdentifier", arguments);
    }
    updateCamera = (() => {
        const position = new Vector3();
        return async () => {
            if (this.pauseGeometryUpdate)
                return;
            this.#updatingGeometry = true;
            // nuke all unprocessed "update finished" actions, as we are triggering a new geometry update sequence
            this.#modelBuilder.removePendingUpdateFinishedAction(this.modelId);
            this.#inverseTransform.copy(this.root.matrixWorld).invert();
            this.#api.camera.getWorldPosition(position);
            if (this.#settings.geometryCacheSize !== undefined)
                this.#api.settingsDispatcher.settings.maxMemoryCache = this.#settings.geometryCacheSize;
            if (this.#settings.gpuMemoryUsage !== undefined)
                this.#api.settingsDispatcher.settings.maxGpuMemoryCache = this.#settings.gpuMemoryUsage;
            // Note: this is geometry memory only, textures are not taken into account
            const gpuMemoryUsage = this.#api.settingsDispatcher.settings.maxGpuMemoryCache ?? calculateGpuMemoryCacheSize();
            const message = {
                type: 8 /* MessageType.CAMERA_UPDATE */,
                modelId: this.modelId,
                camera: {
                    frustum: FrustumHelper.transformFrustum(this.#api.camera.frustum, this.#inverseTransform),
                    position: position.applyMatrix4(this.#inverseTransform),
                    fieldOfView: this.#api.camera.isPerspectiveCamera ? this.#api.camera.fov : undefined,
                    orthoSize: this.#api.camera.isOrthographicCamera ? this.#api.camera.orthoSize * this.#inverseTransform.getMaxScaleOnAxis() : undefined,
                    resolution: Math.max(this.#api.renderingManager.clientWidth, this.#api.renderingManager.clientHeight),
                    xr: this.#api.renderingManager.xr.isStarted,
                    clipPlanes: this.#clipping ? this.#api.renderingManager.clippingPlanes.map(p => new Plane().copy(p).applyMatrix4(this.#inverseTransform)) : undefined,
                    modelTransform: this.root.matrixWorld
                },
                trimbimSettings: Object.assign({}, this.#settings, { gpuMemoryUsage: gpuMemoryUsage, geometryCacheSize: this.#api.settingsDispatcher.settings.maxMemoryCache })
            };
            await this.#messenger.request(message);
        };
    })();
    onGeometryUpdateFinished() {
        this.#updatingGeometry = false;
    }
    async _setSelection(entityIds) {
        return await this.#messenger.call(this.modelId, "_setSelection", arguments);
    }
    async getSelection() {
        return await this.#messenger.call(this.modelId, "getSelection", arguments);
    }
    #toIntersection(hit, childrenEntityIds, caster) {
        return {
            point: new Vector3().copy(hit.point).applyMatrix4(this.root.matrixWorld),
            normal: hit.normal ? new Vector3().copy(hit.normal).transformDirection(this.root.matrixWorld).normalize() : undefined,
            distance: Math.sqrt(hit.cameraDistanceSq) * this.root.matrixWorld.getMaxScaleOnAxis(),
            distanceToRay: hit.distanceSqToRay !== undefined ? Math.sqrt(hit.distanceSqToRay) * this.root.matrixWorld.getMaxScaleOnAxis() : undefined,
            id: hit.entityId,
            childrenIds: childrenEntityIds,
            object: this.root,
            model: this,
            caster: caster,
            pickPriority: hit.pickPriority,
            snapGeometryType: hit.snapGeometryType,
            snapType: hit.snapType,
            snapLineStart: hit.snapLineStart ? new Vector3().copy(hit.snapLineStart).applyMatrix4(this.root.matrixWorld) : undefined,
            snapLineEnd: hit.snapLineEnd ? new Vector3().copy(hit.snapLineEnd).applyMatrix4(this.root.matrixWorld) : undefined,
        };
    }
    #createPickMessage(caster) {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;
        this.#inverseTransform.copy(this.root.matrixWorld).invert();
        const message = { type: 10 /* MessageType.PICK */ };
        message.modelId = this.modelId;
        if (caster.ray) {
            this.#transformedRay.copy(caster.ray).applyMatrix4(this.#inverseTransform);
            message.ray = this.#transformedRay;
        }
        FrustumHelper.transformFrustum(caster.frustum, this.#inverseTransform, this.#transformedFrustum);
        message.frustum = this.#transformedFrustum;
        return message;
    }
    async pick(caster) {
        const message = this.#createPickMessage(caster);
        if (!message)
            return;
        const response = await this.#messenger.request(message);
        if (response.hits && response.hits.length) {
            // only single hit is returned for non-snapped pick
            return this.#toIntersection(response.hits[0], response.childrenEntityIds, caster);
        }
    }
    async pickSnapped(caster, snapTypes) {
        const message = this.#createPickMessage(caster);
        if (!message)
            return;
        message.snapTypes = snapTypes;
        const response = await this.#messenger.request(message);
        if (response.hits) {
            return response.hits.map(h => this.#toIntersection(h, response.childrenEntityIds, caster));
        }
    }
    #pickFollowLineBusy = false;
    async pickFollowLine(entityId, ray, originInstanceId) {
        if (this.#pickFollowLineBusy)
            return;
        this.#pickFollowLineBusy = true;
        this.#inverseTransform.copy(this.root.matrixWorld).invert();
        ray.applyMatrix4(this.#inverseTransform);
        const hit = await this.#messenger.call(this.modelId, "pickFollowLine", arguments);
        const r = hit ? {
            point: new Vector3().copy(hit.point).applyMatrix4(this.root.matrixWorld),
            snapLineStart: new Vector3().copy(hit.snapLineStart).applyMatrix4(this.root.matrixWorld),
            snapLineEnd: new Vector3().copy(hit.snapLineEnd).applyMatrix4(this.root.matrixWorld),
            id: hit.instanceId,
        } : undefined;
        this.#pickFollowLineBusy = false;
        return r;
    }
    async areaPick(caster, containedOnly) {
        delete caster.ray; // only frustum should be included
        const message = this.#createPickMessage(caster);
        if (!message)
            return;
        message.frustumPickContainedOnly = containedOnly;
        const response = await this.#messenger.request(message);
        return {
            id: response.childrenEntityIds && response.childrenEntityIds.length > 0 ? response.childrenEntityIds[0] : null,
            childrenIds: response.childrenEntityIds,
            object: this.root,
            model: this,
            caster: caster
        };
    }
    setHoveredFromEvent(event) {
        this.setHovered(event ? [event.intersection.id] : []);
    }
    async setHovered(entityIds) {
        return await this.#messenger.call(this.modelId, "setHovered", arguments);
    }
    async setVisibility(entityIds, visible) {
        return await this.#messenger.call(this.modelId, "setVisibility", arguments);
    }
    async getVisibility(entityIds) {
        return await this.#messenger.call(this.modelId, "getVisibility", arguments);
    }
    /**
     * Get list of visible entities, takes hierarchical and self visibility into account, does not take layer visibility into account
     * @param visible
     * @param hierarchical @deprecated, doesnt do anything
     */
    async getVisibleEntityIds(visible, hierarchical) {
        return await this.#messenger.call(this.modelId, "getVisibleEntityIds", arguments);
    }
    async resetVisibility() {
        return await this.#messenger.call(this.modelId, "resetVisibility", arguments);
    }
    async setSelfVisibility(entityIds, visible) {
        return await this.#messenger.call(this.modelId, "setSelfVisibility", arguments);
    }
    async getSelfVisibility(entityIds) {
        return await this.#messenger.call(this.modelId, "getSelfVisibility", arguments);
    }
    async resetSelfVisibility() {
        return await this.#messenger.call(this.modelId, "resetSelfVisibility", arguments);
    }
    async setCustomMaterial(entityIds, customMaterial) {
        await this.#messenger.call(this.modelId, "setCustomMaterial", arguments);
    }
    async resetCustomMaterials(entityIds) {
        await this.#messenger.call(this.modelId, "resetCustomMaterials", arguments);
    }
    async getCustomMaterials(entityIds) {
        const materials = await this.#messenger.call(this.modelId, "getCustomMaterials", arguments);
        this.#restoreColors(materials);
        return materials;
    }
    async getCustomMaterialEntityIds() {
        return await this.#messenger.call(this.modelId, "getCustomMaterialEntityIds", arguments);
    }
    async setPickPriority(entityIds, pickPriority) {
        return await this.#messenger.call(this.modelId, "setPickPriority", arguments);
    }
    async getPickPriorities(entityIds) {
        return await this.#messenger.call(this.modelId, "getPickPriorities", arguments);
    }
    async resetPickPriority() {
        return await this.#messenger.call(this.modelId, "resetPickPriority", arguments);
    }
    async getEntityIdsByPickPriority(pickPriority, hierarchical) {
        return await this.#messenger.call(this.modelId, "getEntityIdsByPickPriority", arguments);
    }
    async getHierarchyRoots(hierarchyType) {
        return await this.#messenger.call(this.modelId, "getHierarchyRoots", arguments);
    }
    async getHierarchyOrphans(entityIds, hierarchyType) {
        return await this.#messenger.call(this.modelId, "getHierarchyOrphans", arguments);
    }
    async getEntityIdsWithGeometry() {
        return await this.#messenger.call(this.modelId, "getEntityIdsWithGeometry", arguments);
    }
    /**
     * Retreives hierarchy parents of given children
     * @param entityIds - child ids
     * @param hierarchyType - limit parents to this hierarchy type
     * @param recursive, (default false) if false only direct parents are returned, otherwise returns all parents up to hierarchy roots
     * @param containedOnly, (default false) if false the parent will be returned when atleast one child is given in entityIds, otherwise parent is returned only when all its children are
     */
    async getHierarchyParents(entityIds, hierarchyType, recursive, containedOnly) {
        return await this.#messenger.call(this.modelId, "getHierarchyParents", arguments);
    }
    /**
     * Retreives hierarchy children of given parents
     * @param entityIds - parents ids
     * @param hierarchyType - limit children to this hierarchy type
     * @param recursive, (default false) if false only direct children are returned, otherwise returns tho whole tree or children
     */
    async getHierarchyChildren(entityIds, hierarchyType, recursive) {
        return await this.#messenger.call(this.modelId, "getHierarchyChildren", arguments);
    }
    guidsToEntityIds(guids) {
        const request = {
            type: 14 /* MessageType.GUIDS_TO_ENTITYIDS */,
            modelId: this.modelId,
            guids: guids
        };
        return this.#messenger.request(request).then(message => {
            return message.entityIds;
        });
    }
    getPropertySetNames() {
        const request = {
            type: 11 /* MessageType.PROPERTY_GETSETNAMES */,
            modelId: this.modelId,
        };
        return this.#messenger.request(request).then(message => {
            return message.names;
        });
    }
    getPropertyDefinitions(setName) {
        const request = {
            type: 12 /* MessageType.PROPERTY_GETPROPERTYDEFINITIONS */,
            modelId: this.modelId,
            setName
        };
        return this.#messenger.request(request).then(message => {
            return message.properties;
        });
    }
    getPropertyValues(propertyName) {
        const request = {
            type: 13 /* MessageType.PROPERTY_GETPROPERTYVALUES */,
            modelId: this.modelId,
            propertyName
        };
        return this.#messenger.request(request).then(message => {
            return message.properties;
        });
    }
    async aggregateProperties(entityIds, aggregations) {
        const message = {
            type: 15 /* MessageType.AGGREGATE_PROPERTIES */,
            modelId: this.modelId,
            entityIds: entityIds,
            aggregations: aggregations
        };
        return (await this.#messenger.request(message)).aggregations;
    }
    async getEntitiesLength() {
        return await this.#messenger.call(this.modelId, "getEntitiesLength", arguments);
    }
    async getEntities(entityIds) {
        const entities = await this.#messenger.call(this.modelId, "getEntities", arguments);
        for (const entity of entities) {
            if (entity.identifierType === IdentifierType.Guid)
                entity.identifier = new UUID({ data: entity.identifier.data });
        }
        return entities;
    }
    async getProducts(entityIds) {
        return await this.#messenger.call(this.modelId, "getProducts", arguments);
    }
    async getProperties(entityId) {
        return await this.#messenger.call(this.modelId, "getProperties", arguments);
    }
    async getXRefs() {
        return await this.#messenger.call(this.modelId, "getXRefs", arguments);
    }
    async getGridTags(entityId) {
        return await this.#messenger.call(this.modelId, "getGridTags", arguments);
    }
    async getMapConversions() {
        return this.#messenger.call(this.modelId, "getMapConversions", arguments);
    }
    /**
     * A more general method that returns the geometry of an array of entities has been created to replace this
     * @deprecated use getGeometry instead
     */
    async getEntityGeometry(entityId) {
        const geometries = await this.#messenger.call(this.modelId, "getEntityGeometry", arguments);
        for (const g of geometries)
            g.transform = new Matrix4().fromArray(g.transform.elements);
        return geometries;
    }
    async getGeometry(entityIds) {
        return await this.#messenger.call(this.modelId, "getGeometry", arguments);
    }
    async findEntitiesByProperty(propertySetNameMatch, propertyNameMatch, valueMatch) {
        return await this.#messenger.call(this.modelId, "findEntitiesByProperty", arguments);
    }
    async findEntitiesByGeometryType(geometryType) {
        return await this.#messenger.call(this.modelId, "findEntitiesByGeometryType", arguments);
    }
    async findEntitiesByClass(entityClass) {
        return await this.#messenger.call(this.modelId, "findEntitiesByClass", arguments);
    }
    async findEntitiesByLayer(layerName) {
        return await this.#messenger.call(this.modelId, "findEntitiesByLayer", arguments);
    }
    async processMessage(message) {
        switch (message.type) {
            case 2 /* MessageType.UPDATE_GEOMETRY */:
                this.#updateGeometry(message);
                break;
            case 5 /* MessageType.ADD_MATERIAL */:
                this.#addMaterial(message);
                break;
            case 3 /* MessageType.ADD_TEXTURE */:
                await this.#addTexture(message);
                break;
            case 4 /* MessageType.ADD_TEXT_TEXTURES */:
                this.#addTextTextures(message);
                break;
            case 1 /* MessageType.ERROR */:
                this.#handleError(message);
                break;
        }
    }
    #updateGeometry(message) {
        this.#modelBuilder.addToQueue(message.actions);
        // avoid sending back
        message.actions = undefined;
    }
    #addMaterial(message) {
        this.#restoreColors(message.materials);
        this.#modelBuilder.addMaterials(message.modelId, message.materials);
        // avoid sending back
        message.materials = undefined;
    }
    async #addTexture(message) {
        await this.#modelBuilder.addTexture(message);
    }
    #addTextTextures(message) {
        this.#modelBuilder.addTextTextures(message);
    }
    #handleError(message) {
        this.#api.eventDispatcher.error(message.modelId, message.errorMessage, message.stackTrace);
    }
    #restoreColors(materials) {
        // restore color objects, reduced by thread messaging
        for (const m of materials) {
            if (m && m.color && !m.color.isColor)
                m.color = new Color(m.color.r, m.color.g, m.color.b);
        }
    }
    async #loadFromBuffer(name, buffer, loadOptions) {
        const message = {
            type: 6 /* MessageType.LOAD */,
            modelId: name,
            buffer: buffer,
            loadOptions: loadOptions,
            trimbimSettings: Object.assign({}, this.#settings)
        };
        const response = await this.#messenger.request(message, message.buffer instanceof ArrayBuffer ? [message.buffer] : undefined);
        this.boundingBox.value.min.copy(response.boundingBox.min);
        this.boundingBox.value.max.copy(response.boundingBox.max);
        this.boundingBox.next(this.boundingBox.value);
    }
    async _clearSelection() {
        await this.#messenger.call(this.modelId, "_clearSelection", arguments);
    }
    /**
     * @experimental feature, do not use in production
     */
    async setEntityTransform(entityId, transform) {
        return await this.#messenger.call(this.modelId, "setEntityTransform", arguments);
    }
    /**
     * Creates a copy of model file buffer, including modifications
     */
    async getBuffer() {
        return await this.#messenger.call(this.modelId, "getBuffer", arguments);
    }
    async dispose() {
        this.#trimbimModels.delete(this.modelId);
        this.#loaded = false;
        await this.#messenger.request({ type: 7 /* MessageType.UNLOAD */, modelId: this.modelId });
        this.#messenger.removeModel(this.modelId);
        for (const [batchId, batch] of this.#batches)
            this.#removeBatchObject(batchId, batch);
        this.#modelBuilder.disposeMaterials(this.modelId);
    }
    #removeBatchObject(batchId, batchObject) {
        this.root.remove(batchObject);
        batchObject.geometry.dispose();
        iterate(batchObject.material, m => m.dispose());
        this.#batches.delete(batchId);
        this.#api.selectionEffectPass.removeObject(this.modelId, batchId);
    }
    // TODO: make private
    _addBatch(batchObject) {
        this.root.add(batchObject);
        this.#batches.set(batchObject.userData.id, batchObject);
    }
    // TODO: make private
    _getBatch(batchId) {
        return this.#batches.get(batchId);
    }
    // TODO: make private
    _removeBatch(batchId) {
        const batchObject = this.#batches.get(batchId);
        if (!batchObject)
            return; // TODO: why??
        this.#removeBatchObject(batchId, batchObject);
    }
    /**
     * @experimental feature, do not use in production
     */
    async undo() {
        await this.#messenger.call(this.modelId, "undo", arguments);
        this.#api.selection.set(this.modelId, await this.getSelection(), this);
    }
    /**
     * @experimental feature, do not use in production
     */
    async redo() {
        await this.#messenger.call(this.modelId, "redo", arguments);
        this.#api.selection.set(this.modelId, await this.getSelection(), this);
    }
    createCollisionArray() {
        if (crossOriginIsolated) {
            this.#collisionArray = new Float32Array(new SharedArrayBuffer(6 * 4));
            this.#hasSharedArray = true;
            void this.#messenger.call(this.modelId, "setSharedArray", [this.#collisionArray.buffer]);
        }
        else {
            this.#collisionArray = new Float32Array(6);
            this.#hasSharedArray = false;
        }
    }
    requestCollision = (() => {
        const transformedPosition = new Vector3();
        const transformedDisplacement = new Vector3();
        return (collisionId, position, displacement, capsuleHeight, capsuleWidth) => {
            if (!this.#collisionArray)
                this.createCollisionArray();
            this.#inverseTransform.copy(this.root.matrixWorld).invert(); // TODO: Invert on model transformation instead of for each collision?
            transformedPosition.copy(position).applyMatrix4(this.#inverseTransform);
            transformedDisplacement.copy(displacement).transformDirection(this.#inverseTransform).multiplyScalar(displacement.length());
            const args = [collisionId, transformedPosition, transformedDisplacement, capsuleHeight, capsuleWidth];
            const collisionPromise = this.#messenger.call(this.modelId, "collide", args);
            // Shared memory allows synchronous polling. Request has been sent: no further action needed:
            if (this.#hasSharedArray)
                return;
            // Without shared memory, promise handling has to be done.
            // Simulate the shared array functionality by populating a local array with the result:
            collisionPromise.then(result => {
                this.#collisionArray[0] = collisionId; // Request ID
                if (result === false) {
                    this.#collisionArray[1] = 0;
                    return;
                }
                this.#collisionArray[1] = +result.collided;
                if (result.collided) {
                    this.#collisionArray[2] = result.normal.x;
                    this.#collisionArray[3] = result.normal.y;
                    this.#collisionArray[4] = result.normal.z;
                    this.#collisionArray[5] = result.depth;
                }
            });
        };
    })();
    pollCollision(output) {
        output.collided = this.#collisionArray[1] === 1;
        output.normal.fromArray(this.#collisionArray, 2).transformDirection(this.root.matrixWorld);
        output.depth = this.#collisionArray[5];
        return this.#collisionArray[0];
    }
    collideRay = (() => {
        const transformedPosition = new Vector3();
        const transformedDirection = new Vector3();
        return async (position, direction) => {
            this.#inverseTransform.copy(this.root.matrixWorld).invert(); // TODO: Invert on model transformation instead of for each collision?
            transformedPosition.copy(position).applyMatrix4(this.#inverseTransform);
            transformedDirection.copy(direction).transformDirection(this.#inverseTransform);
            const args = [transformedPosition, transformedDirection];
            return this.#messenger.call(this.modelId, "collideRay", args);
        };
    })();
}
//# sourceMappingURL=TrimbimModel.js.map