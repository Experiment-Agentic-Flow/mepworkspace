import { Box3, Matrix4, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils";
import { FrustumHelper } from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
import { GeometryDefinition, GeometryInstance } from "../TrimBim_generated";
export class BoundingBoxManager {
    constructor(model) {
        this.modelBoundingBox = new Box3();
        this.box = new Box3();
        this.instance = new GeometryInstance();
        this.definition = new GeometryDefinition();
        this.vector3 = new Vector3();
        this.transform = new Matrix4();
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.instanceTransformedBoxes = new Float64Array(this.geometry.instancesLength() * 6);
        this.instanceSizes = new Float32Array(this.geometry.instancesLength());
        this.instanceWidths = new Float32Array(this.geometry.instancesLength());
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
            // Sorting the size vector to find the second largest dimension (width):
            if (size.x > size.y)
                size.set(size.y, size.x, size.z);
            if (size.y > size.z)
                size.set(size.x, size.z, size.y);
            if (size.x > size.y)
                size.set(size.y, size.x, size.z);
            this.instanceWidths[instanceId] = size.y;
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
    /**
     * Returns the width of an instance's local bounding box.
     * The width here is defined as the second largest dimension of the box.
     * @param instanceId The instance ID
     */
    getWidth(instanceId) {
        return this.instanceWidths[instanceId];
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