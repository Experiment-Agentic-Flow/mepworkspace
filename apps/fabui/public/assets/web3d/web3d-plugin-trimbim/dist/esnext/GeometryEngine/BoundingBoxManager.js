import { Box3, Matrix4, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils.js";
import { FrustumHelper } from "@technology/web3d/dist/esnext/Helpers/FrustumHelper.js";
import { GeometryDefinition, GeometryInstance } from "../TrimBim_generated/index.js";
export class BoundingBoxManager {
    modelBoundingBox = new Box3();
    geometry;
    entities;
    instanceTransformedBoxes;
    instanceSizes;
    box = new Box3();
    instance = new GeometryInstance();
    definition = new GeometryDefinition();
    vector3 = new Vector3();
    transform = new Matrix4();
    entityToInstance;
    constructor(model) {
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.instanceTransformedBoxes = new Float64Array(this.geometry.instancesLength() * 6);
        this.instanceSizes = new Float32Array(this.geometry.instancesLength());
        this.calculateBoxes();
        this.analyzeInstances();
    }
    analyzeInstances() {
        this.entityToInstance = new Array(this.entities.entitiesLength());
        const instancesLength = this.geometry.instancesLength();
        const instance = new GeometryInstance();
        const definition = new GeometryDefinition();
        for (let i = 0; i < instancesLength; i++) {
            this.geometry.instances(i, instance);
            this.geometry.definitions(instance.definitionId(), definition);
            const entityId = instance.entityId();
            let instanceIds = this.entityToInstance[entityId];
            if (!instanceIds) {
                instanceIds = [];
                this.entityToInstance[entityId] = instanceIds;
            }
            instanceIds.push(i);
        }
    }
    calculateBoxes() {
        for (let instanceId = 0; instanceId < this.geometry.instancesLength(); instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            TrimbimUtils.getBoundingBox(this.definition, this.box);
            const size = this.box.getSize(this.vector3);
            this.instanceSizes[instanceId] = size.length();
            this.calculateTransformedBoundingBox(instanceId);
        }
    }
    getEntityInstanceIds(entityId) {
        return this.entityToInstance[entityId];
    }
    calculateTransformedBoundingBox(instanceId) {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        TrimbimUtils.getTransform(this.instance, this.entities, this.geometry, this.transform);
        TrimbimUtils.getBoundingBox(this.definition, this.box);
        this.box.applyMatrix4(this.transform);
        this.modelBoundingBox.union(this.box);
        this.setTransformedBoundingBox(instanceId, this.box);
    }
    setTransformedBoundingBox(instanceId, box) {
        box.min.toArray(this.instanceTransformedBoxes, instanceId * 6);
        box.max.toArray(this.instanceTransformedBoxes, instanceId * 6 + 3);
    }
    getTransformedBoundingBox(instanceId) {
        this.box.min.fromArray(this.instanceTransformedBoxes, instanceId * 6);
        this.box.max.fromArray(this.instanceTransformedBoxes, instanceId * 6 + 3);
        return this.box;
    }
    /**
     * Returns the size (diagonal) of an instance's local bounding box, which is an estimate for
     * the size of the instance.
     * @param instanceId The instance ID
     */
    getSize(instanceId) {
        return this.instanceSizes[instanceId];
    }
    QueryRay(ray, clipPlanes) {
        const intersect = (box) => ray.intersectsBox(box);
        const visible = clipPlanes && clipPlanes.length > 0 ?
            (box) => FrustumHelper.planesIntersectBox(clipPlanes, box) : () => true;
        return this.Query(intersect, visible);
    }
    QueryFrustum(frustum, clipPlanes, containedOnly = false) {
        const planes = [...frustum.planes];
        if (clipPlanes)
            planes.push(...clipPlanes);
        const intersect = containedOnly ?
            (box) => FrustumHelper.planesContainBox(planes, box) :
            (box) => FrustumHelper.planesIntersectBox(planes, box);
        return this.Query(intersect, () => true);
    }
    QueryCapsule(capsule, minBoxSize = 0) {
        throw new Error("Not implemented");
    }
    Query(intersectBox, visibleBox) {
        const result = [];
        for (let i = 0; i < this.length; i++) {
            const box = this.getTransformedBoundingBox(i);
            if (intersectBox(box) && visibleBox(box))
                result.push(i);
        }
        return result;
    }
    get length() {
        return this.instanceTransformedBoxes.length / 6;
    }
}
//# sourceMappingURL=BoundingBoxManager.js.map