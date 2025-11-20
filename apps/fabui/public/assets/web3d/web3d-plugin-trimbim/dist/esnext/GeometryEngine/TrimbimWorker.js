import { WorkerTrimbimModel } from "./WorkerTrimbimModel.js";
import { Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
import { AbstractWorker } from "./AbstractWorker.js";
class TrimbimWorker extends AbstractWorker {
    models = new Map();
    sharedArray;
    constructor() {
        super();
        this.it[6 /* MessageType.LOAD */] = async (message) => {
            const model = new WorkerTrimbimModel(message.modelId, message.buffer, this.messenger, message.loadOptions);
            await model.createCaches(message.trimbimSettings);
            this.models.set(message.modelId, model);
            message.buffer = undefined; // remove from response
            message.boundingBox = model.getBoundingBox();
        };
        this.it[7 /* MessageType.UNLOAD */] = (message) => {
            this.models.get(message.modelId).dispose();
            this.models.delete(message.modelId);
        };
        this.it[10 /* MessageType.PICK */] = (message) => {
            // snapped pick
            if (message.snapTypes) {
                message.hits = this.models.get(message.modelId).pickSnapped(restoreRay(message.ray), restoreFrustum(message.frustum), message.snapTypes);
            }
            // ray pick + frustum
            else if (message.ray) {
                const hit = this.models.get(message.modelId).pick(restoreRay(message.ray), restoreFrustum(message.frustum));
                if (hit)
                    message.hits = [hit];
            }
            // frustum only pick
            else
                message.childrenEntityIds = this.models.get(message.modelId).areaPick(restoreFrustum(message.frustum), message.frustumPickContainedOnly);
        };
        this.it[8 /* MessageType.CAMERA_UPDATE */] = (message) => {
            message.camera.frustum = restoreFrustum(message.camera.frustum);
            message.camera.position = restoreVector(message.camera.position);
            message.camera.clipPlanes = restorePlanes(message.camera.clipPlanes);
            const model = this.models.get(message.modelId);
            // model load might be unfinished
            if (model) {
                model.setCamera(message.camera);
                model.setSettings(message.trimbimSettings);
            }
        };
        this.it[9 /* MessageType.GET_BOUNDINGBOXES */] = (message) => {
            message.boundingBoxes = [];
            const model = this.models.get(message.modelId);
            if (message.entityIdGroups) {
                for (const entityIds of message.entityIdGroups) {
                    const box = model.getEntitiesBoundingBox(entityIds);
                    message.boundingBoxes.push(box);
                }
            }
            else {
                const boxEntityIds = [0];
                for (let entityId = 0, l = model.getEntitiesLength(); entityId < l; entityId++) {
                    boxEntityIds[0] = entityId;
                    const box = model.getEntitiesBoundingBox(boxEntityIds);
                    message.boundingBoxes.push(box);
                }
            }
            message.entityIdGroups = undefined;
        };
        this.it[11 /* MessageType.PROPERTY_GETSETNAMES */] = (message) => {
            message.names = this.models.get(message.modelId).getPropertySetNames();
        };
        this.it[12 /* MessageType.PROPERTY_GETPROPERTYDEFINITIONS */] = (message) => {
            message.properties = this.models.get(message.modelId).getPropertyDefinitions(message.setName);
        };
        this.it[13 /* MessageType.PROPERTY_GETPROPERTYVALUES */] = (message) => {
            message.properties = this.models.get(message.modelId).getPropertyValues(message.propertyName);
        };
        this.it[14 /* MessageType.GUIDS_TO_ENTITYIDS */] = (message) => {
            message.entityIds = this.models.get(message.modelId).guidsToEntityIds(message.guids);
        };
        this.it[15 /* MessageType.AGGREGATE_PROPERTIES */] = (message) => {
            this.models.get(message.modelId).aggregateProperties(message.entityIds, message.aggregations);
            message.entityIds = undefined;
        };
        this.it[0 /* MessageType.CALL */] = (message) => {
            processCallMessage(message, this.models);
        };
        this.startUpdateLoop();
    }
    startUpdateLoop() {
        // use setTimeout instead of for loop to allow messages to be received in the middle
        const loop = () => {
            let updateFinished = true;
            const start = performance.now();
            for (const model of this.models.values()) {
                updateFinished = updateFinished && model.updateLoop(start);
                if (performance.now() - start > 15)
                    break;
            }
            // timeout is larger when update is idle
            setTimeout(loop, updateFinished ? 100 : 0);
        };
        loop();
    }
    setSharedArray(array) {
        this.sharedArray = array;
    }
}
export function processCallMessage(message, models) {
    // restore math objects
    for (let i = 0; i < message.args.length; i++) {
        if (message.args[i] && message.args[i].elements)
            message.args[i] = restoreMatrix4(message.args[i]);
        if (message.args[i] && message.args[i].origin && message.args[i].direction)
            message.args[i] = restoreRay(message.args[i]);
    }
    const model = models.get(message.modelId);
    message.result = model[message.methodName].apply(model, message.args);
    message.args = undefined; // save memory (same message is sent back)
}
export function restoreVector(v) {
    return new Vector3().copy(v);
}
export function restorePlanes(planes) {
    if (!planes)
        return planes;
    return planes.map(p => new Plane(restoreVector(p.normal), p.constant));
}
export function restoreFrustum(frustum) {
    if (!frustum)
        return;
    const p = restorePlanes(frustum.planes);
    return new Frustum(p[0], p[1], p[2], p[3], p[4], p[5]);
}
export function restoreRay(ray) {
    return new Ray(restoreVector(ray.origin), restoreVector(ray.direction));
}
export function restoreMatrix4(matrix) {
    return new Matrix4().copy(matrix);
}
const worker = new TrimbimWorker();
self.onmessage = (e) => {
    if (e.data instanceof MessagePort)
        worker.setPort(e.data);
    else if (e.data instanceof SharedArrayBuffer)
        worker.setSharedArray(e.data);
};
//# sourceMappingURL=TrimbimWorker.js.map