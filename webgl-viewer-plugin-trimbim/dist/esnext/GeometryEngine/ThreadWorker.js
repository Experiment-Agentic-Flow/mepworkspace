import { ThreadWorkerModel } from "./ThreadWorkerModel";
import { Frustum, Plane, Ray, Vector3 } from "./ThreeMath";
class ThreadWorker {
    constructor() {
        this.models = new Map();
        this.it = this;
        this.it[2 /* LOAD */] = (message) => {
            const model = new ThreadWorkerModel(message.modelId, message.buffer);
            this.models.set(message.modelId, model);
            message.buffer = undefined; // remove from response
            message.boundingBox = model.getBoundingBox();
        };
        this.it[3 /* UNLOAD */] = (message) => {
            this.models.get(message.modelId).dispose();
            this.models.delete(message.modelId);
        };
        this.it[9 /* PICK */] = (message) => {
            // snapped pick
            if (message.snapTypes) {
                message.hits = this.models.get(message.modelId).pickSnapped(this.restoreRay(message.ray), this.restoreFrustum(message.frustum), message.snapTypes, this.restorePlanes(message.clipPlanes));
            }
            // ray pick + frustum
            else if (message.ray) {
                const hit = this.models.get(message.modelId).pick(this.restoreRay(message.ray), this.restoreFrustum(message.frustum), this.restorePlanes(message.clipPlanes));
                if (hit)
                    message.hits = [hit];
            }
            // frustum only pick
            else
                message.childrenEntityIds = this.models.get(message.modelId).frustumPick(this.restoreFrustum(message.frustum), this.restorePlanes(message.clipPlanes));
        };
        this.it[7 /* MODIFY_STATE */] = (message) => {
            const model = this.models.get(message.modelId);
            if (message.stateType === 2 /* SELECTION */)
                model.setSelection(message.entityIds);
            if (message.stateType === 3 /* HOVER */)
                model.setHovered(message.entityIds);
            else if (message.stateType === 0 /* MATERIAL */)
                model.setMaterial(message.entityIds, message.material);
            else if (message.stateType === 1 /* VISIBILITY */)
                model.setVisibility(message.entityIds, message.visible);
            else if (message.stateType === 4 /* PICK_PRIORITY */)
                model.setPickPriority(message.entityIds, message.pickPriority);
        };
        this.it[21 /* ENTITY_GETENTITIESFROMIDS */] = (message) => {
            message.entities = this.models.get(message.modelId).getEntities(message.entityIds);
        };
        this.it[22 /* ENTITY_GETINFO */] = (message) => {
            const model = this.models.get(message.modelId);
            const entityId = model.getEntityParentId(message.id, message.hierarchyType);
            message.entity = model.getEntity(entityId);
            message.product = model.getEntityProduct(message.id);
            message.properties = model.getEntityProperties(entityId);
        };
        this.it[19 /* ENTITY_GETHIERARCHY */] = (message) => {
            message.hierarchy = this.models.get(message.modelId).getHierarchy(message.hierarchyType, message.options);
        };
        this.it[20 /* ENTITY_GETHIERARCHYTREE */] = (message) => {
            const tree = this.models.get(message.modelId).getHierarchyTree(message.entityIds, message.hierarchyType);
            message.parentIds = tree.parentIds;
            message.childrenIds = tree.childrenIds;
            message.entityIds = undefined;
        };
        this.it[5 /* CAMERA_UPDATE */] = (message) => {
            this.models.get(message.modelId).setCamera(this.restoreFrustum(message.frustum), this.restoreVector(message.position));
        };
        this.it[6 /* GET_BOUNDINGBOXES */] = (message) => {
            message.boundingBoxes = [];
            for (const entityIds of message.entityIdGroups) {
                const box = this.models.get(message.modelId).getEntitiesBoundingBox(entityIds);
                message.boundingBoxes.push(box);
            }
            message.entityIdGroups = undefined;
        };
        this.it[8 /* RESET_STATE */] = (message) => {
            const model = this.models.get(message.modelId);
            if (message.stateType === 0 /* MATERIAL */)
                model.resetMaterials(message.entityIds);
            else if (message.stateType === 2 /* SELECTION */)
                model.clearSelection();
            else if (message.stateType === 1 /* VISIBILITY */)
                model.resetVisibility();
            else if (message.stateType === 4 /* PICK_PRIORITY */)
                model.resetPickPriority();
        };
        this.it[14 /* PROPERTY_GETSETNAMES */] = (message) => {
            message.names = this.models.get(message.modelId).getPropertySetNames();
        };
        this.it[15 /* PROPERTY_GETPROPERTYDEFINITIONS */] = (message) => {
            message.properties = this.models.get(message.modelId).getPropertyDefinitions(message.setName);
        };
        this.it[17 /* PROPERTY_GETPROPERTYVALUES */] = (message) => {
            message.properties = this.models.get(message.modelId).getPropertyValues(message.propertyName);
        };
        this.it[16 /* ENTITY_FILTER */] = (message) => {
            message.entities = this.models.get(message.modelId).getEntitiesByFilter(message.conditions);
        };
        this.it[18 /* GUIDS_TO_ENTITYIDS */] = (message) => {
            message.entityIds = this.models.get(message.modelId).guidsToEntityIds(message.guids);
        };
        this.it[11 /* QUERY */] = (message) => {
            this.models.get(message.modelId).query(message.query);
        };
        this.it[12 /* QUERYPAGE */] = (message) => {
            message.data = this.models.get(message.modelId).queryPage(message.streamId, message.page, message.pageSize);
        };
        this.it[10 /* SETTINGS */] = (message) => {
            this.models.get(message.modelId).setSettings(message.settings);
        };
        this.it[13 /* GET_BY_STATE */] = (message) => {
            message.entityIds = this.models.get(message.modelId).getEntityIdsByState(message.visible, message.pickPriority);
        };
        this.it[23 /* AGGREGATE_PROPERTIES */] = (message) => {
            this.models.get(message.modelId).aggregateProperties(message.entityIds, message.aggregations);
            message.entityIds = undefined;
        };
        this.it[4 /* GET_MATERIALS */] = (message) => {
            message.materials = this.models.get(message.modelId).getMaterials(message.entityIds);
            message.entityIds = undefined;
        };
    }
    restoreVector(v) {
        return new Vector3().copy(v);
    }
    restorePlanes(planes) {
        if (!planes)
            return planes;
        return planes.map(p => new Plane(this.restoreVector(p.normal), p.constant));
    }
    restoreFrustum(frustum) {
        if (!frustum)
            return;
        const p = this.restorePlanes(frustum.planes);
        return new Frustum(p[0], p[1], p[2], p[3], p[4], p[5]);
    }
    restoreRay(ray) {
        return new Ray(this.restoreVector(ray.origin), this.restoreVector(ray.direction));
    }
    onMessage(e) {
        if (!e.data)
            return; // This might happen if worker is very busy. why??
        const message = e.data;
        try {
            this.it[message.type](message);
            postMessage(message);
        }
        catch (error) {
            console.error(error);
            message.error = error.toString();
            postMessage(message);
        }
    }
}
const threadWorker = new ThreadWorker();
self.onmessage = (e) => threadWorker.onMessage(e);
//# sourceMappingURL=ThreadWorker.js.map