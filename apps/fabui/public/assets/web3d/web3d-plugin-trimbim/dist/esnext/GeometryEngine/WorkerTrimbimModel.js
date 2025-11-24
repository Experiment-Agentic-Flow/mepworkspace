import { MaterialManager } from "./MaterialManager.js";
import { Box3 } from "three";
import { LayerManager } from "./LayerManager.js";
import { GeometryManager } from "./GeometryManager.js";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { PickManager } from "./PickManager.js";
import { HierarchyManager } from "./HierarchyManager.js";
import { StaticBoundingBoxManager } from "./StaticBoundingBoxManager.js";
import { BatchingGeometryManager } from "./BatchingGeometryManager.js";
import { QueryManager } from "./QueryManager.js";
import { TextureManager } from "./TextureManager.js";
import { Model } from "../TrimBim_generated/index.js";
import { ByteBuffer } from "flatbuffers";
import { TestBoundingBoxManager } from "./TestBoundingBoxManager.js";
import { EntityHierarchyStateWithHistory } from "./EntityHierarchyStateWithHistory.js";
import { iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { SharedTextDecoder } from "./SharedTextDecoder.js";
import { CollisionManager } from "./CollisionManager.js";
/**
 * This class is a Worker-side implementation of TrimbimModel interface (they both implement TrimbimWorkerProtocol)
 * This class initializes all managers, which are related to geometry engine
 * If some geometry engine class is not initialized here, it should not be called a "Manager"
 * Call it i.e. "Helper" or something else
 */
export class WorkerTrimbimModel {
    modelId;
    messenger;
    loadOptions;
    model;
    geometryManager;
    materialManager;
    textureManager;
    boundingBoxManager;
    pickManager;
    layerManager;
    entityState;
    hierarchyManager;
    queryManager;
    collisionManager;
    camera;
    collisionArray;
    constructor(modelId, buffer, messenger, loadOptions) {
        this.modelId = modelId;
        this.messenger = messenger;
        this.loadOptions = loadOptions;
        const buf = new ByteBuffer(new Uint8Array(buffer));
        this.replaceTextDecoder(buf);
        this.model = Model.getRootAsModel(buf);
        this.layerManager = new LayerManager(this.model);
        this.boundingBoxManager = loadOptions.editing ? new BoundingBoxManager(this.model) :
            loadOptions.testFailure !== undefined ? new TestBoundingBoxManager(this.model, loadOptions.testFailure) :
                new StaticBoundingBoxManager(this.model);
        this.textureManager = new TextureManager(modelId, messenger);
        this.materialManager = new MaterialManager(modelId, this.textureManager, (m, t) => messenger.request(m, t));
        this.hierarchyManager = new HierarchyManager(this.model);
        this.entityState = new EntityHierarchyStateWithHistory(this.model, this.hierarchyManager);
    }
    // Replace TextDecoder with SharedTextDecoder to support SharedArrayBuffer
    replaceTextDecoder(byteBuffer) {
        // @ts-ignore
        if (byteBuffer.text_decoder_ === undefined)
            throw new Error("ByteBuffer text_decoder_ can not be replaced");
        // @ts-ignore
        byteBuffer.text_decoder_ = new SharedTextDecoder();
    }
    async createCaches(trimbimSettings) {
        await this.textureManager.sendModelTextures(this.model);
        const materialIdMap = this.materialManager.sendModelMaterials(this.model);
        // model editing requires batching to be disabled
        this.queryManager = new QueryManager(this.model, this.boundingBoxManager, this.hierarchyManager);
        this.geometryManager = this.loadOptions.editing ? new GeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.queryManager, this.textureManager, materialIdMap) :
            new BatchingGeometryManager(this.modelId, this.messenger, this.model, this.boundingBoxManager, this.entityState, this.layerManager, this.queryManager, this.textureManager, materialIdMap);
        this.setSettings(trimbimSettings);
        this.pickManager = new PickManager(this.model, this.boundingBoxManager, this.geometryManager, this.entityState, this.layerManager);
        this.collisionManager = new CollisionManager(this.model, this.boundingBoxManager, this.geometryManager);
        await this.geometryManager.createGeometryPrototypes();
    }
    updateLoop(timestamp) {
        this.geometryManager.updateLoop(timestamp);
        return this.geometryManager.updateFinished;
    }
    pick(ray, frustum) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.pick(ray, frustum, this.camera.clipPlanes);
    }
    pickSnapped(ray, frustum, snapTypes) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.pickSnapped(ray, frustum, snapTypes, this.camera.clipPlanes);
    }
    pickFollowLine(entityId, ray, originInstanceId) {
        return this.pickManager.pickFollowLine(entityId, ray, originInstanceId);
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
    getHierarchyChildren(entityIds, hierarchyType, recursive) {
        return this.hierarchyManager.getChildren(entityIds, hierarchyType, recursive);
    }
    areaPick(frustum, containedOnly) {
        if (!this.camera)
            return; // geometry update paused
        return this.pickManager.areaPick(frustum, this.camera.clipPlanes, containedOnly);
    }
    _setSelection(entityIds) {
        this.entityState.saveStateSnapshot();
        this.entityState.clearSelection();
        this.forEachEntity(entityIds, entityId => this.entityState.setSelected(entityId, true));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    getSelection() {
        const result = [];
        for (let entityId = 0; entityId < this.entityState.length; entityId++)
            if (this.entityState.isSelected(entityId))
                result.push(entityId);
        return result;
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
        this.entityState.saveCustomMaterialSnapshot();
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
        this.entityState.saveStateSnapshot();
        this.forEachEntity(entityIds, entityId => this.entityState.setVisible(entityId, visible));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    getVisibility(entityIds) {
        return entityIds.map(entityId => this.entityState.isVisible(entityId));
    }
    setPickPriority(entityIds, pickPriority) {
        this.entityState.saveStateSnapshot();
        this.forEachEntity(entityIds, entityId => this.entityState.setPickPriority(entityId, pickPriority));
    }
    getPickPriorities(entityIds) {
        const result = [];
        this.forEachEntity(entityIds, entityId => {
            result.push(this.entityState.getPickPriority(entityId));
        });
        return result;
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
    findEntityLayers(entityIds) {
        entityIds = entityIds.concat(this.hierarchyManager.getChildren(entityIds, undefined, true));
        return this.layerManager.findEntityLayers(entityIds);
    }
    setLayerVisibilities(layerIds, visible) {
        this.layerManager.setLayerVisibilities(layerIds, visible);
        this.geometryManager.forceUpdate();
    }
    getLayerVisibilities(layerIds) {
        return this.layerManager.getLayerVisibilities(layerIds);
    }
    findLayersByEntities(entityIds) {
        const layerIds = this.findEntityLayers(entityIds);
        return layerIds.map(layerId => this.layerManager.getLayers()[layerId]);
    }
    getLayerVisibility(layer) {
        return this.layerManager.getLayerVisibilities([this.layerManager.getLayerIndex(layer)])[0];
    }
    setLayerVisibility(layer, visible) {
        this.layerManager.setLayerVisibilities([this.layerManager.getLayerIndex(layer)], visible);
        this.geometryManager.forceUpdate();
    }
    getEntityParentId(entityId, hierarchyType) {
        if (hierarchyType === undefined)
            return entityId;
        const parentId = this.queryManager.getParents([entityId], hierarchyType)[0];
        return parentId ?? entityId;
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
        if (instanceIds) {
            for (const instanceId of instanceIds) {
                tags.push(...this.geometryManager.getGridTags(instanceId));
            }
        }
        return tags;
    }
    getMapConversions() {
        return this.queryManager.getMapConversions();
    }
    getEntityGeometry(entityId) {
        const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
        const result = new Array();
        for (const instanceId of instanceIds) {
            const ig = this.geometryManager.getInstanceGeometry(instanceId, 0 /* LODLevel.Full */);
            iterate(ig.geometries, (d) => {
                result.push({
                    transform: ig.transform.clone(),
                    indices: d.indices,
                    positions: d.positions,
                    normals: d.normals
                });
            });
        }
        return result;
    }
    getGeometry(entityIds) {
        const result = new Array(entityIds.length);
        for (let i = 0; i < entityIds.length; i++) {
            result[i] = this.getEntityGeometry(entityIds[i]);
        }
        return result;
    }
    aggregateProperties(entityIds, aggregations) {
        return this.queryManager.aggregateProperties(entityIds, aggregations);
    }
    findEntitiesByClass(entityClass) {
        return this.queryManager.findByClass(entityClass);
    }
    findEntitiesByProperty(propertySetNameMatch, propertyNameMatch, valueMatch) {
        return this.queryManager.findByProperty(propertySetNameMatch, propertyNameMatch, valueMatch);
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
    setSettings(trimbimSettings) {
        this.entityState.setSettings(trimbimSettings);
        this.geometryManager.setSettings(trimbimSettings);
    }
    getBoundingBox() {
        return this.boundingBoxManager.modelBoundingBox;
    }
    getEntitiesBoundingBox(entityIds) {
        const box = new Box3();
        this.queryManager.getAABBFromIds(entityIds, box);
        return box;
    }
    getBoundingBoxesForConnectIdentifier(entityIds) {
        const result = [];
        this.forEachEntity(entityIds, entityId => {
            const box = new Box3();
            const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
            if (instanceIds)
                instanceIds.forEach(instanceId => box.union(this.boundingBoxManager.getTransformedBoundingBox(instanceId)));
            result.push(box);
        });
        return result;
    }
    resetCustomMaterials(entityIds) {
        this.entityState.saveCustomMaterialSnapshot();
        if (entityIds) {
            for (const entityId of entityIds)
                this.entityState.setCustomMaterialId(entityId, 0);
        }
        else
            this.entityState.resetMaterialIds();
        this.geometryManager.forceUpdate();
    }
    _clearSelection() {
        this.entityState.saveStateSnapshot();
        this.entityState.clearSelection();
        this.geometryManager.forceUpdate();
    }
    resetVisibility() {
        this.entityState.saveStateSnapshot();
        this.entityState.resetVisibility();
        this.geometryManager.forceUpdate();
    }
    setSelfVisibility(entityIds, visible) {
        this.entityState.saveStateSnapshot();
        this.forEachEntity(entityIds, entityId => this.entityState.setSelfVisible(entityId, visible));
        this.geometryManager.forceStateUpdate(entityIds);
    }
    getSelfVisibility(entityIds) {
        return entityIds.map(entityId => this.entityState.isSelfVisible(entityId));
    }
    resetSelfVisibility() {
        this.entityState.saveStateSnapshot();
        this.entityState.resetSelfVisibility();
        this.geometryManager.forceUpdate();
    }
    resetPickPriority() {
        this.entityState.saveStateSnapshot();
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
    getVisibleEntityIds(visible) {
        const filter = (entityId) => (this.entityState.isVisibleByHierarchy(entityId) &&
            this.entityState.isSelfVisible(entityId)) === visible;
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
    undo() {
        this.entityState.undo();
        this.geometryManager.forceUpdate();
    }
    redo() {
        this.entityState.redo();
        this.geometryManager.forceUpdate();
    }
    setSharedArray(array) {
        this.collisionArray = new Float32Array(array);
    }
    collide(requestId, position, displacement, capsuleHeight, capsuleWidth) {
        const collision = this.collisionManager.collide(position, displacement, capsuleHeight, capsuleWidth);
        if (this.collisionArray) {
            this.collisionArray[1] = +collision.collided;
            if (collision.collided) {
                collision.normal.toArray(this.collisionArray, 2);
                this.collisionArray[5] = collision.depth;
            }
            this.collisionArray[0] = requestId; // Write ID at the end to prevent race a condition
        }
        if (collision.collided)
            return collision;
        return false; // Save memory by not copying collision object into message when not needed
    }
    collideRay(position, direction) {
        return this.collisionManager.collideRay(position, direction);
    }
    dispose() {
        this.geometryManager.dispose();
    }
}
//# sourceMappingURL=WorkerTrimbimModel.js.map