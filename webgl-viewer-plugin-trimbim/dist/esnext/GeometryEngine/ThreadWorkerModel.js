import { ModelStateManager } from "./QueryHandling/ModelStateManager";
import { GeometryManager } from "./GeometryManager";
import { MaterialManager } from "./MaterialManager";
import { InstanceManager } from "./InstanceManager";
import { ModelBuilderWorker } from "./QueryHandling/ModelBuilderWorker";
import { LodManager } from "./LodManager";
import { ClusterManager } from "./ClusterManager";
import { EntityManager } from "./EntityManager";
import { parse } from "./QueryHandling/Parser";
import { find } from "./QueryHandling/find";
import { flatbuffers } from "flatbuffers";
import { ModelState } from "./ModelState";
import { Trimble } from "../TrimBim_generated";
import { Box3 } from "./ThreeMath";
var Fbs = Trimble.Technology.TrimBim.Fbs;
import { PickHandler } from "./QueryHandling/PickHandler";
export class ThreadWorkerModel {
    constructor(modelId, buffer) {
        this.modelId = modelId;
        const buf = new flatbuffers.ByteBuffer(new Uint8Array(buffer));
        const model = Fbs.Model.getRootAsModel(buf);
        this.model = model;
        this.state = new ModelState(model.geometry().instancesLength());
        this.instanceManager = new InstanceManager(model);
        this.lodManager = new LodManager();
        this.geometryManager = new GeometryManager(this.modelId, model, this.instanceManager, this.lodManager);
        this.entityManager = new EntityManager(model.entities(), model.properties());
        this.materialManager = new MaterialManager(this.modelId);
        const materialIds = this.materialManager.addModelMaterials(model);
        this.clusterManager = new ClusterManager(this.modelId, model, this.instanceManager, this.geometryManager, this.lodManager, this.state, materialIds);
        this.modelStateManager = new ModelStateManager(this.modelId, this.materialManager, this.clusterManager, this.instanceManager, this.lodManager, this.state);
        this.modelBuilderWorker = new ModelBuilderWorker(this.modelId, this.clusterManager, this.instanceManager, this.geometryManager, this.lodManager, model);
        this.pickHandler = new PickHandler(this.model, this.instanceManager.boundingBoxes, this.instanceManager, this.geometryManager, this.state);
    }
    pick(ray, frustum, clipPlanes) {
        return this.pickHandler.pick(ray, frustum, clipPlanes);
    }
    pickSnapped(ray, frustum, snapTypes, clipPlanes) {
        return this.pickHandler.pickSnapped(ray, frustum, snapTypes, clipPlanes);
    }
    getHierarchyTree(entityIds, hierarchyType) {
        return this.entityManager.getHierarchyTree(entityIds, hierarchyType);
    }
    frustumPick(frustum, clipPlanes) {
        return this.pickHandler.frustumPick(frustum, clipPlanes);
    }
    setSelection(entityIds) {
        this.modelStateManager.setSelection(entityIds);
    }
    setHovered(entityIds) {
        this.modelStateManager.setHovered(entityIds);
    }
    setMaterial(entityIds, material) {
        this.modelStateManager.setMaterial(entityIds, material);
        this.modelBuilderWorker.forceUpdate();
    }
    getMaterials(entityIds) {
        return this.modelStateManager.getMaterials(entityIds);
    }
    setVisibility(entityIds, visible) {
        this.modelStateManager.setVisibility(entityIds, visible);
        this.modelBuilderWorker.forceUpdate();
    }
    setPickPriority(entityIds, pickPriority) {
        this.modelStateManager.setPickPriority(entityIds, pickPriority);
    }
    getEntities(entityIds) {
        return this.entityManager.getEntitiesFromIds(entityIds);
    }
    getEntityParentId(entityId, hierarchyType) {
        if (hierarchyType === undefined)
            return entityId;
        const parentId = this.entityManager.getParents([entityId], hierarchyType)[0];
        return parentId !== undefined ? parentId : entityId;
    }
    getEntity(entityId) {
        return this.entityManager.getEntity(entityId);
    }
    getEntityProduct(entityId) {
        const productId = this.entityManager.getProductId(entityId);
        return productId !== undefined ? this.entityManager.getProduct(productId) : undefined;
    }
    getEntityProperties(entityId) {
        const propertySetIds = this.entityManager.getPropertySetIdsFromEntity(entityId);
        const properties = [];
        for (const propertySetId of propertySetIds) {
            properties.push(this.entityManager.getPropertySet(propertySetId));
        }
        return properties;
    }
    getHierarchy(hierarchyType, options) {
        return this.entityManager.getHierarchy(hierarchyType, options);
    }
    setCamera(frustum, position) {
        this.modelBuilderWorker.buildGeometryForCamera(frustum, position);
    }
    getBoundingBox() {
        return this.instanceManager.worldBoundingbox;
    }
    getEntitiesBoundingBox(entityIds) {
        const box = new Box3();
        this.instanceManager.getAABBFromIds(entityIds, box);
        return box;
    }
    resetMaterials(entityIds) {
        this.modelStateManager.resetMaterials(entityIds);
        this.modelBuilderWorker.forceUpdate();
    }
    clearSelection() {
        this.modelStateManager.clearSelection();
    }
    resetVisibility() {
        this.modelStateManager.resetVisibility();
        this.modelBuilderWorker.forceUpdate();
    }
    resetPickPriority() {
        this.modelStateManager.resetPickPriority();
    }
    getPropertySetNames() {
        return this.entityManager.getPropertySetNames();
    }
    getPropertyDefinitions(propertySetName) {
        return this.entityManager.getPropertyDefinitions(propertySetName);
    }
    getPropertyValues(propertyName) {
        return this.entityManager.getPropertyValues(propertyName);
    }
    getEntitiesByFilter(conditions) {
        const logicalNode = parse(conditions);
        return [...this.entityManager.filterProperties(logicalNode)];
    }
    guidsToEntityIds(guids) {
        return this.entityManager.getEntityIdsFromGuids(guids);
    }
    query(request) {
        if (request.find)
            find(this.entityManager, this.instanceManager, request);
    }
    queryPage(streamId, page, pageSize) {
        return this.entityManager.getPropertyStreamPage(streamId, page, pageSize);
    }
    setSettings(settings) {
        this.geometryManager.settings = settings;
    }
    getEntityIdsByState(visible, pickPriority) {
        const result = [];
        for (const e of this.instanceManager.entityToInstance) {
            if ((visible === undefined || this.state.isVisible(e[1][0]) === visible) &&
                (pickPriority === undefined || this.state.getPickPriority(e[1][0]) === pickPriority))
                result.push(e[0]);
        }
        return result;
    }
    aggregateProperties(entityIds, aggregations) {
        for (const entityId of entityIds) {
            const propSets = this.getEntityProperties(entityId);
            for (const a of aggregations)
                this.aggregate(a, propSets);
        }
    }
    getProperty(propSets, propertySetName, propertyName) {
        const set = propSets.find(s => s.name === propertySetName);
        return set ? set.properties.find(p => p.name === propertyName) : undefined;
    }
    aggregate(aggregation, propSets) {
        if (aggregation.operator === 1 /* SHARED */) {
            if (aggregation.value === null)
                return; // value varies
            const property = this.getProperty(propSets, aggregation.propertySetName, aggregation.propertyName);
            if (property) {
                if (aggregation.value === undefined) {
                    aggregation.value = property.value;
                    aggregation.type = property.type;
                }
                else if (aggregation.value !== property.value)
                    aggregation.value = null;
            }
            else {
                aggregation.value = null;
            }
        }
        else if (aggregation.operator === 0 /* SUM */) {
            const property = this.getProperty(propSets, aggregation.propertySetName, aggregation.propertyName);
            if (property) {
                if (aggregation.value === undefined) {
                    aggregation.value = 0;
                    aggregation.type = property.type;
                }
                aggregation.value += typeof property.value === "string" ? Number.parseFloat(property.value) : property.value;
            }
        }
    }
    dispose() {
        this.clusterManager.dispose();
        this.modelBuilderWorker.dispose();
    }
}
//# sourceMappingURL=ThreadWorkerModel.js.map