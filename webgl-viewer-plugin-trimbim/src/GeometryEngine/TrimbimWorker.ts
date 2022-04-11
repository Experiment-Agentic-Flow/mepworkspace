import {
    AggregatePropertiesMessage,
    ICallMessage,
    ICameraUpdateMessage,
    IGetBoundingBoxesMessage,
    IGetPropertyDefinitionsMessage,
    IGetPropertySetNamesMessage,
    IGetPropertyValuesMessage,
    IGuidsToEntityIdsMessage,
    ILoadMessage,
    IPickMessage,
    IUnloadMessage,
    MessageType
} from "./WorkerMessages";
import {WorkerTrimbimModel} from "./WorkerTrimbimModel";
import {Frustum, Matrix4, Plane, Ray, Vector3} from "three";
import {AbstractWorker} from "./AbstractWorker";

class TrimbimWorker extends AbstractWorker {
    private models: Map<string, WorkerTrimbimModel> = new Map();

    constructor() {
        super();

        this.it[MessageType.LOAD] = async (message: ILoadMessage) => {
            const model = new WorkerTrimbimModel(message.modelId, message.buffer, this.messenger, message.editing);
            await model.createCaches();
            this.models.set(message.modelId, model);

            message.buffer = undefined; // remove from response
            message.boundingBox = model.getBoundingBox();
        };

        this.it[MessageType.UNLOAD] = (message: IUnloadMessage) => {
            this.models.get(message.modelId).dispose();
            this.models.delete(message.modelId);
        };

        this.it[MessageType.PICK] = (message: IPickMessage) => {
            // snapped pick
            if (message.snapTypes) {
                message.hits = this.models.get(message.modelId).pickSnapped(restoreRay(message.ray), restoreFrustum(message.frustum), message.snapTypes);
            }

            // ray pick + frustum
            else if (message.ray) {
                const hit = this.models.get(message.modelId).pick(restoreRay(message.ray), restoreFrustum(message.frustum), message.navigation);
                if (hit) message.hits = [hit];
            }

            // frustum only pick
            else
                message.childrenEntityIds = this.models.get(message.modelId).areaPick(restoreFrustum(message.frustum), message.frustumPickContainedOnly);
        };

        this.it[MessageType.CAMERA_UPDATE] = (message: ICameraUpdateMessage) => {
            message.camera.frustum = restoreFrustum(message.camera.frustum);
            message.camera.position = restoreVector(message.camera.position);
            message.camera.clipPlanes = restorePlanes(message.camera.clipPlanes);
            const model = this.models.get(message.modelId);
            // model load might be unfinished
            if (model) model.setCamera(message.camera);
        };

        this.it[MessageType.GET_BOUNDINGBOXES] = (message: IGetBoundingBoxesMessage) => {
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

        this.it[MessageType.PROPERTY_GETSETNAMES] = (message: IGetPropertySetNamesMessage) => {
            message.names = this.models.get(message.modelId).getPropertySetNames();
        };

        this.it[MessageType.PROPERTY_GETPROPERTYDEFINITIONS] = (message: IGetPropertyDefinitionsMessage) => {
            message.properties = this.models.get(message.modelId).getPropertyDefinitions(message.setName);
        };

        this.it[MessageType.PROPERTY_GETPROPERTYVALUES] = (message: IGetPropertyValuesMessage) => {
            message.properties = this.models.get(message.modelId).getPropertyValues(message.propertyName);
        };

        this.it[MessageType.GUIDS_TO_ENTITYIDS] = (message: IGuidsToEntityIdsMessage) => {
            message.entityIds = this.models.get(message.modelId).guidsToEntityIds(message.guids);
        };

        this.it[MessageType.AGGREGATE_PROPERTIES] = (message: AggregatePropertiesMessage) => {
            this.models.get(message.modelId).aggregateProperties(message.entityIds, message.aggregations);
            message.entityIds = undefined;
        };

        this.it[MessageType.CALL] = (message: ICallMessage) => {
            processCallMessage(message, this.models);
        };

        this.startUpdateLoop();
    }

    startUpdateLoop(): void {
        // use setTimeout instead of for loop to allow messages to be received in the middle
        const loop = () => {
            let updateFinished = true;
            const start = performance.now();
            for (const model of this.models.values()) {
                updateFinished = updateFinished && model.updateLoop(start);
                if (performance.now() - start > 15) break;
            }
            // timeout is larger when update is idle
            setTimeout(loop, updateFinished ? 100 : 0);
        };
        loop();
    }
}

export function processCallMessage(message: ICallMessage, models: Map<string, any>): void {
    // restore math objects
    for (let i = 0; i < message.args.length; i++) {
        if (message.args[i] && message.args[i].elements) message.args[i] = restoreMatrix4(message.args[i]);
        if (message.args[i] && message.args[i].origin && message.args[i].direction) message.args[i] = restoreRay(message.args[i]);
    }

    const model = models.get(message.modelId) as any;
    message.result = model[message.methodName].apply(model, message.args);
    message.args = undefined; // save memory (same message is sent back)
}

export function restoreVector(v: Vector3): Vector3 {
    return new Vector3().copy(v);
}

export function restorePlanes(planes: Plane[]): Plane[] {
    if (!planes) return planes;
    return planes.map(p => new Plane(restoreVector(p.normal), p.constant));
}

export function restoreFrustum(frustum: Frustum): Frustum {
    if (!frustum) return;
    const p = restorePlanes(frustum.planes);
    return new Frustum(p[0], p[1], p[2], p[3], p[4], p[5]);
}

export function restoreRay(ray: Ray): Ray {
    return new Ray(restoreVector(ray.origin), restoreVector(ray.direction));
}

export function restoreMatrix4(matrix: Matrix4): Matrix4 {
    return new Matrix4().copy(matrix);
}


declare var self: DedicatedWorkerGlobalScope;
const worker = new TrimbimWorker();
self.onmessage = (e: MessageEvent) => worker.setPort(e.data);

