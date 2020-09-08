import { Model } from "@technology/webgl-viewer/dist/esnext/Viewer/Model";
import { Box3, Frustum, Matrix4, Ray, Vector3 } from "three";
import { UUID } from "../UUID";
import { colorToThreeJS, transformModel } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { Utils } from "../GeometryEngine/Utils";
export class TrimbimModel extends Model {
    constructor(name, _api, _modelBuilder, _clipPlaneTool, _settings, _messenger) {
        super(name);
        this._api = _api;
        this._modelBuilder = _modelBuilder;
        this._clipPlaneTool = _clipPlaneTool;
        this._settings = _settings;
        this._messenger = _messenger;
        this._batches = new Map();
        this._updatingGeometry = false;
        this.isSelectable = true;
        this._customMaterialEntityIds = new Set();
        this.transformedRay = new Ray();
        this.transformedFrustum = new Frustum();
        this.updateCamera = (() => {
            const transformedPosition = new Vector3();
            return async (frustum, position) => {
                this._updatingGeometry = true;
                // nuke all unprocessed "update finished" actions, as we are triggering a new geometry update sequence
                this._modelBuilder.removePendingUpdateFinishedAction(this.name);
                this._inverseTransform.getInverse(this.matrixWorld);
                const message = {
                    type: 5 /* CAMERA_UPDATE */,
                    modelId: this.name,
                    frustum: Utils.transformFrustum(frustum, this._inverseTransform),
                    position: transformedPosition.copy(position).applyMatrix4(this._inverseTransform)
                };
                await this._messenger.request(message);
            };
        })();
        this._inverseTransform = new Matrix4();
        this.frustumCulled = false;
        this._onSelectionChange = () => {
            const selection = this._api.selection.get(this.name);
            if (!selection || selection.length === 0)
                this.clearSelection();
            else
                this._setSelection(selection);
        };
    }
    async load(buffer) {
        await this._loadFromBuffer(this.name, buffer);
        await this._updateSettings(this._settings);
        this._loaded = true;
        this._updatingGeometry = true;
        this._api.selection.subscribe(this._onSelectionChange);
    }
    isBuilding() {
        console.log(!this._loaded, this._updatingGeometry, this._modelBuilder.isProcessingQueue());
        return !this._loaded || this._updatingGeometry || this._modelBuilder.isProcessingQueue();
    }
    async _updateSettings(settings) {
        await this._messenger.request({ type: 10 /* SETTINGS */, modelId: this.name, settings });
    }
    transform(matrix) {
        transformModel(this, matrix);
        this._api.camera.next(this._api.camera.value);
    }
    async getBoundingBox(entityIds) {
        if (!entityIds)
            return this.boundingBox.value;
        const request = {
            type: 6 /* GET_BOUNDINGBOXES */,
            modelId: this.name,
            entityIdGroups: [entityIds]
        };
        const box = (await this._messenger.request(request)).boundingBoxes[0];
        return new Box3().copy(box).applyMatrix4(this.matrixWorld);
    }
    async getUntransformedBoundingBoxes(entityIds) {
        const message = {
            type: 6 /* GET_BOUNDINGBOXES */,
            modelId: this.name,
            entityIdGroups: entityIds.map(id => [id])
        };
        const boxes = (await this._messenger.request(message)).boundingBoxes;
        return boxes.map(b => new Box3().copy(b));
    }
    onGeometryUpdateFinished() {
        this._updatingGeometry = false;
    }
    _setSelection(entityIds) {
        const requestSelection = {
            type: 7 /* MODIFY_STATE */,
            modelId: this.name,
            stateType: 2 /* SELECTION */,
            entityIds
        };
        this._messenger.request(requestSelection);
    }
    getClipPlanes() {
        const planes = [];
        for (const cp of this._clipPlaneTool)
            planes.push(cp.plane);
        return planes;
    }
    toIntersection(hit, childrenEntityIds, caster) {
        return {
            point: new Vector3().copy(hit.point).applyMatrix4(this.matrixWorld),
            normal: hit.normal ? new Vector3().copy(hit.normal).transformDirection(this.matrixWorld).normalize() : undefined,
            distance: hit.distance,
            id: hit.entityId,
            childrenIds: childrenEntityIds,
            object: this,
            model: this,
            caster: caster,
            pickPriority: hit.pickPriority,
            snapType: hit.snapType
        };
    }
    createPickMessage(caster) {
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;
        this._inverseTransform.getInverse(this.matrixWorld);
        const message = { type: 9 /* PICK */ };
        message.modelId = this.name;
        message.clipPlanes = this.getClipPlanes().map(p => p.clone().applyMatrix4(this._inverseTransform));
        if (caster.ray) {
            this.transformedRay.copy(caster.ray).applyMatrix4(this._inverseTransform);
            message.ray = this.transformedRay;
        }
        Utils.transformFrustum(caster.frustum, this._inverseTransform, this.transformedFrustum);
        message.frustum = this.transformedFrustum;
        return message;
    }
    async pick(caster) {
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;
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
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;
        const message = this.createPickMessage(caster);
        if (!message)
            return;
        message.snapTypes = snapTypes;
        const response = await this._messenger.request(message);
        if (response.hits) {
            return response.hits.map(h => this.toIntersection(h, response.childrenEntityIds, caster));
        }
    }
    async pickFrustum(caster) {
        delete caster.ray; // only frustum should be included
        const message = this.createPickMessage(caster);
        if (!message)
            return;
        const response = await this._messenger.request(message);
        return {
            id: response.childrenEntityIds && response.childrenEntityIds.length > 0 ? response.childrenEntityIds[0] : null,
            childrenIds: response.childrenEntityIds,
            object: this,
            model: this
        };
    }
    setHovered(event) {
        const requestSelection = {
            type: 7 /* MODIFY_STATE */,
            modelId: this.name,
            stateType: 3 /* HOVER */,
            entityIds: event ? [event.intersection.id] : null
        };
        this._messenger.request(requestSelection);
    }
    async setVisibility(visible, entityIds) {
        if (visible && !entityIds)
            return this.resetVisibility(); // same result, but faster
        const transferObject = {
            type: 7 /* MODIFY_STATE */,
            modelId: this.name,
            stateType: 1 /* VISIBILITY */,
            entityIds: entityIds,
            visible: visible
        };
        await this._messenger.request(transferObject);
    }
    async getVisibleEntityIds(visible) {
        const msg = {
            type: 13 /* GET_BY_STATE */,
            modelId: this.name,
            visible: visible
        };
        return (await this._messenger.request(msg)).entityIds;
    }
    async resetVisibility() {
        const msg = {
            type: 8 /* RESET_STATE */,
            modelId: this.name,
            stateType: 1 /* VISIBILITY */
        };
        await this._messenger.request(msg);
    }
    async setMaterial(material, entityIds) {
        if (!entityIds)
            entityIds = (await this.query({ find: {} })).output.find.entityIds;
        const metaMaterial = {
            color: material.color ? colorToThreeJS(material.color).getHex() : undefined,
            opacity: material.opacity
        };
        this.setMetaMaterial(metaMaterial, entityIds);
    }
    async setMetaMaterial(material, entityIds) {
        const transferObject = {
            type: 7 /* MODIFY_STATE */,
            modelId: this.name,
            stateType: 0 /* MATERIAL */,
            entityIds: entityIds,
            material
        };
        await this._messenger.request(transferObject);
        entityIds.forEach(id => this._customMaterialEntityIds.add(id));
    }
    async resetMaterial(entityIds) {
        const msg = {
            type: 8 /* RESET_STATE */,
            modelId: this.name,
            stateType: 0 /* MATERIAL */,
            entityIds: entityIds
        };
        await this._messenger.request(msg);
        if (entityIds)
            entityIds.forEach(id => this._customMaterialEntityIds.delete(id));
        else
            this._customMaterialEntityIds.clear();
    }
    getCustomMaterialEntityIds() {
        return Array.from(this._customMaterialEntityIds);
    }
    async getMaterials(entityIds) {
        const msg = {
            type: 4 /* GET_MATERIALS */,
            modelId: this.name,
            entityIds: entityIds
        };
        return (await this._messenger.request(msg)).materials;
    }
    async setPickPriority(pickPriority, entityIds) {
        const transferObject = {
            type: 7 /* MODIFY_STATE */,
            modelId: this.name,
            stateType: 4 /* PICK_PRIORITY */,
            entityIds: entityIds,
            pickPriority: pickPriority
        };
        await this._messenger.request(transferObject);
    }
    async resetPickPriority() {
        const msg = {
            type: 8 /* RESET_STATE */,
            modelId: this.name,
            stateType: 4 /* PICK_PRIORITY */
        };
        await this._messenger.request(msg);
    }
    async getEntityIdsByPickPriority(pickPriority) {
        const msg = {
            type: 13 /* GET_BY_STATE */,
            modelId: this.name,
            pickPriority: pickPriority
        };
        return (await this._messenger.request(msg)).entityIds;
    }
    getHierarchy(type, options) {
        const request = {
            type: 19 /* ENTITY_GETHIERARCHY */,
            modelId: this.name,
            hierarchyType: type,
            options: options
        };
        return this._messenger.request(request).then(message => {
            const catalog = message.hierarchy;
            if (catalog.products !== undefined ||
                catalog.entities !== undefined ||
                catalog.propertySets !== undefined) {
                TrimbimModel._unpackHierarchy(message.hierarchy.hierarchy, catalog);
            }
            return message.hierarchy.hierarchy;
        });
    }
    getHierarchyTree(entityIds, hierarchyType) {
        const request = {
            type: 20 /* ENTITY_GETHIERARCHYTREE */,
            modelId: this.name,
            hierarchyType: hierarchyType,
            entityIds: entityIds
        };
        return this._messenger.request(request).then(message => { return { parentIds: message.parentIds, childrenIds: message.childrenIds }; });
    }
    static _unpackHierarchy(nodes, catalog) {
        for (const node of nodes) {
            if (catalog.products !== undefined) {
                node.product = catalog.products.get(node.productId);
            }
            if (catalog.entities !== undefined) {
                node.entity = catalog.entities.get(node.id);
            }
            if (catalog.propertySets !== undefined) {
                if (node.propertySetIds !== undefined) {
                    const sets = new Array(node.propertySetIds.length);
                    for (let i = 0; i < node.propertySetIds.length; i++) {
                        const propertySetId = node.propertySetIds[i];
                        sets[i] = catalog.propertySets.get(propertySetId);
                    }
                    node.properties = sets;
                }
                else {
                    node.properties = undefined;
                }
            }
            TrimbimModel._unpackHierarchy(node.children, catalog);
        }
    }
    guidsToEntityIds(guids) {
        const request = {
            type: 18 /* GUIDS_TO_ENTITYIDS */,
            modelId: this.name,
            guids: guids
        };
        return this._messenger.request(request).then(message => {
            return message.entityIds;
        });
    }
    getEntityInfo(entityId, hierarchyType) {
        const request = {
            type: 22 /* ENTITY_GETINFO */,
            modelId: this.name,
            id: entityId,
            hierarchyType: hierarchyType
        };
        return this._messenger.request(request).then(message => {
            const entity = message.entity;
            if (entity.identifierType === 0 /* Guid */) {
                entity.identifier = new UUID({ data: entity.identifier.data });
            }
            return {
                id: entityId,
                entity: message.entity,
                product: message.product,
                properties: message.properties
            };
        });
    }
    getPropertySetNames() {
        const request = {
            type: 14 /* PROPERTY_GETSETNAMES */,
            modelId: this.name,
        };
        return this._messenger.request(request).then(message => {
            return message.names;
        });
    }
    getPropertyDefinitions(setName) {
        const request = {
            type: 15 /* PROPERTY_GETPROPERTYDEFINITIONS */,
            modelId: this.name,
            setName
        };
        return this._messenger.request(request).then(message => {
            return message.properties;
        });
    }
    getPropertyValues(propertyName) {
        const request = {
            type: 17 /* PROPERTY_GETPROPERTYVALUES */,
            modelId: this.name,
            propertyName
        };
        return this._messenger.request(request).then(message => {
            return message.properties;
        });
    }
    async aggregateProperties(entityIds, aggregations) {
        const message = {
            type: 23 /* AGGREGATE_PROPERTIES */,
            modelId: this.name,
            entityIds: entityIds,
            aggregations: aggregations
        };
        return (await this._messenger.request(message)).aggregations;
    }
    async query(query) {
        const request = {
            type: 11 /* QUERY */,
            modelId: this.name,
            query: query
        };
        const res = await this._messenger.request(request);
        if (request.query.find && request.query.find.stream) {
            const callback = (params) => {
                const req = {
                    type: 12 /* QUERYPAGE */,
                    modelId: this.name,
                    streamId: res.query.output.find.streamId,
                    page: params.page,
                    pageSize: params.pageSize
                };
                return this._messenger.request(req).then(r => r.data);
            };
            const output = res.query.output;
            output.find.callback = callback;
            return { output };
        }
        else {
            const output = res.query.output;
            return { output };
        }
    }
    getEntityIdsByQuery(conditions) {
        const request = {
            type: 16 /* ENTITY_FILTER */,
            modelId: this.name,
            conditions
        };
        return this._messenger
            .request(request)
            .then(message => message.entities);
    }
    getEntities(entityIds) {
        const request = {
            type: 21 /* ENTITY_GETENTITIESFROMIDS */,
            modelId: this.name,
            entityIds
        };
        return this._messenger.request(request).then(message => {
            const entities = message.entities;
            for (let i = 0, l = entities.length; i < l; i++) {
                const entity = entities[i];
                if (entity.identifierType === 0 /* Guid */) {
                    entity.identifier = new UUID({ data: entity.identifier.data });
                }
            }
            return entities;
        });
    }
    updateGeometry(message) {
        this._modelBuilder.addToQueue(message.actions);
    }
    addMaterial(message) {
        this._modelBuilder.addMaterials(message);
    }
    async _loadFromBuffer(name, buffer) {
        const geometry = {
            type: 2 /* LOAD */,
            modelId: name,
            buffer
        };
        const response = await this._messenger.request(geometry, [geometry.buffer]);
        this.boundingBox.value.min.copy(response.boundingBox.min);
        this.boundingBox.value.max.copy(response.boundingBox.max);
        this.boundingBox.next(this.boundingBox.value);
    }
    clearSelection() {
        const msg = {
            type: 8 /* RESET_STATE */,
            modelId: this.name,
            stateType: 2 /* SELECTION */
        };
        this._messenger.request(msg);
    }
    async dispose() {
        this._loaded = false;
        this._api.selection.unsubscribe(this._onSelectionChange);
        await this._messenger.request({ type: 3 /* UNLOAD */, modelId: this.name });
        for (const [batchId, batch] of this._batches)
            this._modelBuilder.removeBatch(this, batchId, batch);
        this._modelBuilder.disposeMaterials(this.name);
    }
}
//# sourceMappingURL=TrimbimModel.js.map