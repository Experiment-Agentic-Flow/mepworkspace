import {Box3, Frustum, Matrix4, Plane, Ray, Vector3} from "three";
import {TrimbimUtils} from "./TrimbimUtils";
import {FrustumHelper} from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
import {GeometryDefinition, GeometryInstance, Model, ModelEntities, ModelGeometry} from "../TrimBim_generated";

export class BoundingBoxManager {
    modelBoundingBox = new Box3();

    private geometry: ModelGeometry;
    private entities: ModelEntities;
    private instanceTransformedBoxes: Float64Array;
    private instanceSizes: Float32Array;
    private instanceWidths: Float32Array;
    private box = new Box3();
    private instance = new GeometryInstance();
    private definition = new GeometryDefinition();
    private vector3 = new Vector3();
    private transform = new Matrix4();
    private entityToInstance: number[][];

    constructor(model: Model) {
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.instanceTransformedBoxes = new Float64Array(this.geometry.instancesLength() * 6);
        this.instanceSizes = new Float32Array(this.geometry.instancesLength());
        this.instanceWidths = new Float32Array(this.geometry.instancesLength());
        this.calculateBoxes();
        this.analyzeInstances();
    }

    private analyzeInstances(): void {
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

    private calculateBoxes(): void {
        for (let instanceId = 0; instanceId < this.geometry.instancesLength(); instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            TrimbimUtils.getBoundingBox(this.definition, this.box);

            const size = this.box.getSize(this.vector3);
            this.instanceSizes[instanceId] = size.length();

            // Sorting the size vector to find the second largest dimension (width):
            if (size.x > size.y) size.set(size.y, size.x, size.z);
            if (size.y > size.z) size.set(size.x, size.z, size.y);
            if (size.x > size.y) size.set(size.y, size.x, size.z);
            this.instanceWidths[instanceId] = size.y;

            this.calculateTransformedBoundingBox(instanceId);
        }
    }

    getEntityInstanceIds(entityId: number): number[] {
        return this.entityToInstance[entityId];
    }

    calculateTransformedBoundingBox(instanceId: number): void {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);

        TrimbimUtils.getTransform(this.instance, this.entities, this.geometry, this.transform);
        TrimbimUtils.getBoundingBox(this.definition, this.box);
        this.box.applyMatrix4(this.transform);
        this.modelBoundingBox.union(this.box);
        this.setTransformedBoundingBox(instanceId, this.box);
    }

    private setTransformedBoundingBox(instanceId: number, box: Box3): void {
        box.min.toArray(this.instanceTransformedBoxes, instanceId * 6);
        box.max.toArray(this.instanceTransformedBoxes, instanceId * 6 + 3);
    }

    getTransformedBoundingBox(instanceId: number): Box3 {
        this.box.min.fromArray(this.instanceTransformedBoxes, instanceId * 6);
        this.box.max.fromArray(this.instanceTransformedBoxes, instanceId * 6 + 3);
        return this.box;
    }

    /**
     * Returns the size (diagonal) of an instance's local bounding box, which is an estimate for
     * the size of the instance.
     * @param instanceId The instance ID
     */
    getSize(instanceId: number): number {
        return this.instanceSizes[instanceId];
    }

    /**
     * Returns the width of an instance's local bounding box.
     * The width here is defined as the second largest dimension of the box.
     * @param instanceId The instance ID
     */
    getWidth(instanceId: number): number {
        return this.instanceWidths[instanceId];
    }

    QueryRay(ray: Ray, clipPlanes: Plane[]): number[] {
        const intersect = (box: Box3) => ray.intersectsBox(box);
        const visible = clipPlanes && clipPlanes.length > 0 ?
            (box: Box3) => FrustumHelper.planesIntersectBox(clipPlanes, box) : () => true;
        return this.Query(intersect, visible);
    }

    QueryFrustum(frustum: Frustum, clipPlanes: Plane[], containedOnly: boolean = false): number[] {
        const planes = [...frustum.planes];
        if (clipPlanes) planes.push(...clipPlanes);
        const intersect = containedOnly ?
            (box: Box3) => FrustumHelper.planesContainBox(planes, box) :
            (box: Box3) => FrustumHelper.planesIntersectBox(planes, box);
        return this.Query(intersect, () => true);
    }

    private Query(intersectBox: (box: Box3) => boolean, visibleBox: (box: Box3) => boolean): number[] {
        const result: number[] = [];
        for (let i = 0; i < this.length; i++) {
            const box = this.getTransformedBoundingBox(i);
            if (intersectBox(box) && visibleBox(box)) result.push(i);
        }
        return result;
    }

    get length(): number {
        return this.instanceTransformedBoxes.length / 6;
    }
}
