import { GeometryDefinition, GeometryInstance } from "../TrimBim_generated/index.js";
import { Matrix4, Ray, Vector3 } from "three";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
import { TrimbimUtils } from "./TrimbimUtils.js";
export class CollisionManager {
    boundingBoxManager;
    geometryManager;
    geometry;
    entities;
    instance = new GeometryInstance();
    definition = new GeometryDefinition();
    capsule = new Capsule();
    minBoundingBoxSize = 0.1;
    constructor(model, boundingBoxManager, geometryManager) {
        this.boundingBoxManager = boundingBoxManager;
        this.geometryManager = geometryManager;
        this.geometry = model.geometry();
        this.entities = model.entities();
    }
    collide = (() => {
        const p = new Vector3();
        const v = new Vector3();
        const movingCapsule = new Capsule();
        const collision = {
            collided: false,
            normal: new Vector3(),
            depth: 0,
        };
        return (position, displacement, capsuleHeight, capsuleWidth) => {
            const radius = 0.5 * capsuleWidth;
            this.capsule.start.set(0, 0, radius);
            this.capsule.end.set(0, 0, capsuleHeight - radius);
            this.capsule.radius = radius;
            p.copy(position).add(displacement);
            this.capsule.translate(p);
            movingCapsule.copy(this.capsule);
            collision.collided = false;
            const candidateIds = this.boundingBoxManager.QueryCapsule(movingCapsule, this.minBoundingBoxSize);
            for (const instanceId of candidateIds) {
                const collided = this.collideInstance(instanceId, movingCapsule);
                if (collided)
                    collision.collided = true;
            }
            if (collision.collided) {
                movingCapsule.getCenter(collision.normal).sub(this.capsule.getCenter(v));
                collision.depth = collision.normal.length();
                collision.normal.normalize();
            }
            return collision;
        };
    })();
    collideInstance = (() => {
        const localCapsule = new Capsule();
        const transform = new Matrix4();
        const inverseTransform = new Matrix4();
        const intersection = {
            normal: new Vector3(),
            depth: 0,
        };
        return (instanceId, movingCapsule) => {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            if (!this.geometryManager.getIsMesh(this.definition.type()))
                return false;
            if (!this.geometryManager.isVisibleByState(instanceId))
                return false;
            // Transform capsule to local space:
            TrimbimUtils.getTransform(this.instance, this.entities, this.geometry, transform);
            inverseTransform.copy(transform).invert();
            localCapsule.copy(movingCapsule).applyMatrix4(inverseTransform);
            if (this.geometryManager.collide(this.definition, localCapsule, intersection)) {
                // Transform back:
                intersection.normal.transformDirection(transform);
                // Accumulate change:
                movingCapsule.translate(intersection.normal.multiplyScalar(intersection.depth));
                return true;
            }
            return false;
        };
    })();
    collideRay = (() => {
        const emptyList = [];
        const ray = new Ray();
        const localRay = new Ray();
        const transform = new Matrix4();
        const inverseTransform = new Matrix4();
        return (position, direction) => {
            ray.set(position, direction);
            const candidateIds = this.boundingBoxManager.QueryRay(ray, emptyList);
            for (const instanceId of candidateIds) {
                if (!this.geometryManager.isVisibleByState(instanceId))
                    continue;
                this.geometry.instances(instanceId, this.instance);
                this.geometry.definitions(this.instance.definitionId(), this.definition);
                if (!this.geometryManager.getIsMesh(this.definition.type()))
                    continue;
                // Transform ray to local space:
                TrimbimUtils.getTransform(this.instance, this.entities, this.geometry, transform);
                inverseTransform.copy(transform).invert();
                localRay.copy(ray).applyMatrix4(inverseTransform);
                const hits = this.geometryManager.pick(this.definition, undefined, 0 /* SnapType.FACE */, localRay, undefined, []);
                if (hits && hits.length)
                    return true;
            }
            return false;
        };
    })();
}
//# sourceMappingURL=CollisionManager.js.map