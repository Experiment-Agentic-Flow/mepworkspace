import { MaterialManager } from "./MaterialManager";
import { Box3 } from "three";
import { LayerManager } from "./LayerManager";
import { GeometryManager } from "./GeometryManager";
import { BoundingBoxManager } from "./BoundingBoxManager";
import { PickManager } from "./PickManager";
import { EntityHierarchyState } from "./EntityHierarchyState";
import { HierarchyManager } from "./HierarchyManager";
import { StaticBoundingBoxManager } from "./StaticBoundingBoxManager";
import { BatchingGeometryManager } from "./BatchingGeometryManager";
import { QueryManager } from "./QueryManager";
import { TextureManager } from "./TextureManager";
import { Model } from "../TrimBim_generated";
import { ByteBuffer } from "flatbuffers";
export class WorkerTrimbimModel {
    constructor(modelId, buffer, messenger, editing) {
        this.modelId = modelId;
        this.messenger = messenger;
        this.editing = editing;
        const buf = new ByteBuffer(new Uint8Array(buffer));
        this.model = Model.getRootAsModel(buf);
        this.layerManager = new LayerManager(this.model);
        this.boundingBoxManager = editing ? new BoundingBoxManager(this.model) : new StaticBoundingBoxManager(this.model);
        this.textureManager = new TextureManager(modelId, messenger);
        this.materialManager = new MaterialManager(modelId, this.textureManager, (m, t) => messenger.request(m, t));
        this.hierarchyManager = new HierarchyManager(this.model);
        this.entityState = new EntityHierarchyState(this.model, this.hierarchyManager);
    }
    async createCaches() {
        await this.textureManager.sendModelTextures(this.model);
        const materialIdMap = this.materialManager.sendModelMaterials(this.model);
        // model editing requires batching to be disabled
        this.geometryManager = this.editing ? new GeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.textureManager, materialIdMap) :
            new BatchingGeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.textureManager, materialIdMap);
        this.pickManager = new PickManager(this.model, this.boundingBoxManager, this.geometryManager, this.entityState, this.layerManager);
        this.queryManager = new QueryManager(this.model, this.boundingBoxManager, this.hierarchyManager);
        await this.geometryManager.createGeometryPrototypes();
    }
    updateLoop(timestamp) {
        this.geometryManager.updateLoop(timestamp);
        return this.geometryManager.updateFinished;
    }
    pick(ray, frustum, navigation) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.pick(ray, frustum, this.camera.clipPlanes, navigation);
    }
    pickSnapped(ray, frustum, snapTypes) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.pickSnapped(ray, frustum, snapTypes, this.camera.clipPlanes);
    }
    pickOnLine(entityId, ray) {
        return this.pickManager.pickOnLine(entityId, ray);
    }
    getHierarchyRoots(hierarchyType) {
        return this.hierarchyManager.getRoots(hierarchyType);
    }
    getHierarchyOrphans(entityIds, hierarchyType) {
        return this.hierarchyManager.getOrphans(entityIds, hierarchyType);
    }
    getEntityIdsWithGeometry() {
        return this.geometryManager.getEntityIdsWithGeometry();
    }
    getHierarchyParents(entityIds, hierarchyType, recursive, containedOnly) {
        return this.hierarchyManager.getParents(entityIds, hierarchyType, recursive, containedOnly);
    }
    getHierarchyChildren(entityIds, recursive) {
        return this.hierarchyManager.getChildren(entityIds, recursive);
    }
    areaPick(frustum, containedOnly) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.areaPick(frustum, this.camera.clipPlanes, containedOnly);
    }
    setSelection(entityIds) {
        this.entityState.clearSelection();
        this.forEachEntity(entityIds, entityId => this.entityState.setSelected(entityId, true));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    forEachEntity(entityIds, loop) {
        if (entityIds)
            for (let i = 0; i < entityIds.length; i++)
                loop(entityIds[i], i);
        else
            for (let entityId = 0; entityId < this.entityState.length; entityId++)
                loop(entityId, entityId);
    }
    setHovered(entityIds) {
        this.entityState.resetHovered();
        this.forEachEntity(entityIds, entityId => this.entityState.setHovered(entityId, true));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    setCustomMaterial(entityIds, material) {
        // copy some parameters from old materials
        const newMaterials = [];
        this.forEachEntity(entityIds, entityId => {
            const oldMatId = this.entityState.getCustomMaterialId(entityId);
            if (oldMatId) {
                const oldMat = this.materialManager.getMaterial(oldMatId);
                const newMat = Object.assign({}, material);
                if (newMat.color === undefined && oldMat.color !== undefined)
                    newMat.color = oldMat.color;
                if (newMat.opacity === undefined && oldMat.opacity !== undefined)
                    newMat.opacity = oldMat.opacity;
                if (newMat.transparent === undefined && oldMat.transparent !== undefined)
                    newMat.transparent = oldMat.transparent;
                if (newMat.side === undefined && oldMat.side !== undefined)
                    newMat.side = oldMat.side;
                if (newMat.textureId === undefined && oldMat.textureId !== undefined)
                    newMat.textureId = oldMat.textureId;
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
    getCustomMaterials(entityIds) {
        const result = [];
        this.forEachEntity(entityIds, entityId => {
            const materialId = this.entityState.getCustomMaterialId(entityId);
            result.push(materialId ? this.materialManager.getMaterial(materialId) : undefined);
        });
        return result;
    }
    getCustomMaterialEntityIds() {
        const result = [];
        for (let entityId = 0; entityId < this.entityState.length; entityId++)
            if (this.entityState.getCustomMaterialId(entityId))
                result.push(entityId);
        return result;
    }
    setVisibility(entityIds, visible) {
        this.forEachEntity(entityIds, entityId => this.entityState.setVisible(entityId, visible));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    setPickPriority(entityIds, pickPriority) {
        this.forEachEntity(entityIds, entityId => this.entityState.setPickPriority(entityId, pickPriority));
    }
    getEntitiesLength() {
        return this.model.entities().entitiesLength();
    }
    getEntities(entityIds) {
        return this.queryManager.getEntitiesFromIds(entityIds);
    }
    getProducts(entityIds) {
        const products = new Array(entityIds.length);
        for (let i = 0; i < entityIds.length; i++) {
            products[i] = this.getEntityProduct(entityIds[i]);
        }
        return products;
    }
    getLayers() {
        return this.layerManager.getLayers();
    }
    findLayersByEntities(entityIds) {
        entityIds = entityIds.concat(this.hierarchyManager.getChildren(entityIds, true));
        return this.layerManager.findLayersByEntities(entityIds);
    }
    getLayerVisibility(layer) {
        return this.layerManager.getLayerVisibility(layer);
    }
    setLayerVisibility(layer, visible) {
        this.layerManager.setLayerVisibility(layer, visible);
        this.geometryManager.forceUpdate();
    }
    getEntityParentId(entityId, hierarchyType) {
        if (hierarchyType === undefined)
            return entityId;
        const parentId = this.queryManager.getParents([entityId], hierarchyType)[0];
        return parentId !== undefined ? parentId : entityId;
    }
    getEntity(entityId) {
        return this.queryManager.getEntity(entityId);
    }
    getEntityProduct(entityId) {
        return this.queryManager.getProduct(this.queryManager.getProductId(entityId));
    }
    getProperties(entityId) {
        return this.queryManager.getProperties(entityId);
    }
    getXRefs() {
        return this.queryManager.getXRefs();
    }
    getGridTags(entityId) {
        const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
        const tags = [];
        for (const instanceId of instanceIds) {
            tags.push(...this.geometryManager.getGridTags(instanceId));
        }
        return tags;
    }
    aggregateProperties(entityIds, aggregations) {
        return this.queryManager.aggregateProperties(entityIds, aggregations);
    }
    findEntitiesByClass(entityClass) {
        return this.queryManager.findByClass(entityClass);
    }
    findEntitiesByProperty(nameMatch, valueMatch) {
        return this.queryManager.findByProperty(nameMatch, valueMatch);
    }
    findEntitiesByGeometryType(geometryType) {
        return this.queryManager.findByGeometryType(geometryType);
    }
    findEntitiesByLayer(layerName) {
        return this.queryManager.findEntitiesByLayer(this.layerManager.getLayerIndex(layerName));
    }
    setCamera(camera) {
        this.camera = camera;
        this.geometryManager.setCamera(camera);
    }
    getBoundingBox() {
        return this.boundingBoxManager.modelBoundingBox;
    }
    getEntitiesBoundingBox(entityIds) {
        const box = new Box3();
        this.queryManager.getAABBFromIds(entityIds, box);
        return box;
    }
    resetCustomMaterials(entityIds) {
        if (entityIds) {
            for (const entityId of entityIds)
                this.entityState.setCustomMaterialId(entityId, 0);
        }
        else
            this.entityState.resetMaterialIds();
        this.geometryManager.forceUpdate();
    }
    clearSelection() {
        this.entityState.clearSelection();
        this.geometryManager.forceUpdate();
    }
    resetVisibility() {
        this.entityState.resetVisibility();
        this.geometryManager.forceUpdate();
    }
    resetPickPriority() {
        this.entityState.resetPickPriority();
    }
    getPropertySetNames() {
        return this.queryManager.getPropertySetNames();
    }
    getPropertyDefinitions(propertySetName) {
        return this.queryManager.getPropertyDefinitions(propertySetName);
    }
    getPropertyValues(propertyName) {
        return this.queryManager.getPropertyValues(propertyName);
    }
    guidsToEntityIds(guids) {
        return this.queryManager.getEntityIdsFromGuids(guids);
    }
    getVisibleEntityIds(visible, hierarchical) {
        const filter = hierarchical ?
            (entityId) => this.entityState.isVisibleByHierarchy(entityId) === visible :
            (entityId) => this.entityState.isVisible(entityId) === visible;
        return this.getEntityIdsByState(filter);
    }
    getEntityIdsByPickPriority(pickPriority, hierarchical) {
        const filter = hierarchical ?
            (entityId) => this.entityState.getPickPriorityByHierarchy(entityId) === pickPriority :
            (entityId) => this.entityState.getPickPriority(entityId) === pickPriority;
        return this.getEntityIdsByState(filter);
    }
    getEntityIdsByState(filter) {
        const result = [];
        for (let entityId = 0, len = this.model.entities().entitiesLength(); entityId < len; entityId++) {
            if (filter(entityId))
                result.push(entityId);
        }
        return result;
    }
    setEntityTransform(entityId, transform) {
        this.geometryManager.setEntityTransform(entityId, transform);
    }
    getBuffer() {
        return this.model.bb.bytes().buffer;
    }
    dispose() {
        this.geometryManager.dispose();
    }
}
//# sourceMappingURL=WorkerTrimbimModel.js.map