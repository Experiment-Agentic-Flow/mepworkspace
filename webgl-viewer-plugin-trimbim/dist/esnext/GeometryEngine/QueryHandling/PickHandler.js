import { InputBox, QuantizedAxisAlignedBox3Tree } from "./QuantizedAxisAlignedBox3Tree";
import { Frustum, Matrix4, Plane, Ray } from "../ThreeMath";
import { Trimble } from "../../TrimBim_generated";
import { Utils } from "../Utils";
var Fbs = Trimble.Technology.TrimBim.Fbs;
export class PickHandler {
    constructor(model, _boundingBoxes, _instanceManager, _geometryManager, _state) {
        this._boundingBoxes = _boundingBoxes;
        this._instanceManager = _instanceManager;
        this._geometryManager = _geometryManager;
        this._state = _state;
        this.instance = new Fbs.GeometryInstance();
        this.definition = new Fbs.GeometryDefinition();
        this.getEntityId = (() => {
            const instance = new Fbs.GeometryInstance();
            return (id) => {
                this._geometry.instances(id, instance);
                return instance.entityId();
            };
        })();
        this.pickGeometry = (() => {
            const localRay = new Ray();
            const localFrustum = new Frustum();
            const transform = new Matrix4();
            const inverseTransform = new Matrix4();
            return (instanceId, definition, instance, ray, frustum, snapType, clipPlanes) => {
                this._instanceManager.getTransform(instance, transform);
                inverseTransform.getInverse(transform);
                localRay.copy(ray).applyMatrix4(inverseTransform);
                Utils.transformFrustum(frustum, inverseTransform, localFrustum);
                let hitsPoints = this._geometryManager.pick(definition, snapType, localRay, localFrustum);
                if (hitsPoints && clipPlanes && clipPlanes.length > 0) {
                    const transformedPlanes = this.transformClipPlanes(clipPlanes, inverseTransform);
                    hitsPoints = hitsPoints.filter(hit => Utils.insideNonIntersectingPlanes(hit.point, transformedPlanes));
                }
                const hits = [];
                if (hitsPoints) {
                    hitsPoints.forEach(h => {
                        const hit = h;
                        hit.point.applyMatrix4(transform);
                        if (hit.normal)
                            hit.normal.transformDirection(transform);
                        hit.instanceId = instanceId;
                        hit.entityId = this.getEntityId(hit.instanceId);
                        hit.pickPriority = this._state.getPickPriority(hit.instanceId);
                        hit.distance = ray.origin.distanceTo(hit.point);
                        hit.snapType = snapType;
                        hits.push(hit);
                    });
                }
                return hits;
            };
        })();
        this._geometry = model.geometry();
        const inputBoxes = [];
        for (let i = 0; i < this._boundingBoxes.length / 6; i++) {
            inputBoxes.push(new InputBox(i, i));
        }
        this.searchTree = new QuantizedAxisAlignedBox3Tree(this._boundingBoxes, inputBoxes);
        inputBoxes.length = 0;
    }
    filterVisibleInstances(instanceIds) {
        return instanceIds.filter(id => this._state.isVisible(id) && this._state.getPickPriority(id) !== 2 /* NO_PICK */);
    }
    frustumPick(frustum, clipPlanes) {
        const instanceIds = this.filterVisibleInstances(this.searchTree.QueryFrustum(frustum, clipPlanes));
        return instanceIds.map(id => this.getEntityId(id));
    }
    pick(ray, frustum, clipPlanes) {
        const frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes);
        if (frustumPickIds.length === 0)
            return;
        const rayPickIds = this.pickBoundingBoxes(ray, clipPlanes);
        const hits = [];
        for (const instanceId of frustumPickIds) {
            this._geometry.instances(instanceId, this.instance);
            this._geometry.definitions(this.instance.definitionId(), this.definition);
            const objectType = this._geometryManager.getObjectType(this.definition.type());
            // do not perform geometry picking if mesh bounds are not ray picked (early optimization)
            if (objectType === 0 /* MESH */ && !rayPickIds.includes(instanceId))
                continue;
            hits.push(...this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, undefined, clipPlanes));
        }
        if (hits.length === 0)
            return;
        const highPriorityHits = hits.filter(h => this._state.getPickPriority(h.instanceId) === 1 /* HIGH */);
        return highPriorityHits.length > 0 ? this.findClosestHit(highPriorityHits) : this.findClosestHit(hits);
    }
    pickSnapped(ray, frustum, snapTypes, clipPlanes) {
        const hits = [];
        const mainHit = this.pick(ray, frustum, clipPlanes);
        if (!mainHit)
            return this.pickSnappedEdges(ray, frustum, snapTypes, clipPlanes);
        this._geometry.instances(mainHit.instanceId, this.instance);
        this._geometry.definitions(this.instance.definitionId(), this.definition);
        for (const snapType of snapTypes) {
            hits.push(...this.pickGeometry(mainHit.instanceId, this.definition, this.instance, ray, frustum, snapType, clipPlanes));
        }
        return hits;
    }
    pickSnappedEdges(ray, frustum, snapTypes, clipPlanes) {
        const hits = [];
        if (snapTypes.includes(1 /* EDGE */) || snapTypes.includes(2 /* POINT */)) {
            const frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes);
            for (const instanceId of frustumPickIds) {
                this._geometry.instances(instanceId, this.instance);
                this._geometry.definitions(this.instance.definitionId(), this.definition);
                for (const snapType of snapTypes) {
                    if (snapType !== 0 /* SURFACE */)
                        hits.push(...this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, snapType, clipPlanes));
                }
            }
        }
        return hits;
    }
    pickBoundingBoxes(shape, clipPlanes) {
        const instanceIds = shape instanceof Ray ?
            this.searchTree.QueryRay(shape, clipPlanes) :
            this.searchTree.QueryFrustum(shape, clipPlanes);
        return this.filterVisibleInstances(instanceIds);
    }
    findClosestHit(hits) {
        return hits.reduce((h1, h2) => h1.distance < h2.distance ? h1 : h2);
    }
    transformClipPlanes(clipPlanes, m) {
        if (clipPlanes) {
            return clipPlanes.map(plane => {
                const newPlane = new Plane().copy(plane);
                return newPlane.applyMatrix4(m);
            });
        }
        else {
            return [];
        }
    }
}
export const getBoundingBox = (id, box, boundingBoxes) => {
    box.min.set(boundingBoxes[id * 6], boundingBoxes[id * 6 + 1], boundingBoxes[id * 6 + 2]);
    box.max.set(boundingBoxes[id * 6 + 3], boundingBoxes[id * 6 + 4], boundingBoxes[id * 6 + 5]);
};
//# sourceMappingURL=PickHandler.js.map