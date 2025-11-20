import { Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils.js";
import { FrustumHelper } from "@technology/web3d/dist/esnext/Helpers/FrustumHelper.js";
import { GeometryDefinition, GeometryInstance } from "../TrimBim_generated/index.js";
export class PickManager {
    boundingBoxManager;
    geometryManager;
    entityState;
    layerManager;
    _geometry;
    entities;
    instance = new GeometryInstance();
    definition = new GeometryDefinition();
    facePlane = new Plane();
    constructor(model, boundingBoxManager, geometryManager, entityState, layerManager) {
        this.boundingBoxManager = boundingBoxManager;
        this.geometryManager = geometryManager;
        this.entityState = entityState;
        this.layerManager = layerManager;
        this._geometry = model.geometry();
        this.entities = model.entities();
    }
    filterPickableInstances(instanceIds) {
        return instanceIds.filter(instanceId => {
            this._geometry.instances(instanceId, this.instance);
            return this.entityState.isVisibleByHierarchy(this.instance.entityId()) && this.entityState.isSelfVisible(this.instance.entityId()) &&
                this.entityState.getPickPriorityByHierarchy(this.instance.entityId()) !== 2 /* TrimbimPickPriority.NO_PICK */ &&
                this.layerManager.isVisible(this.instance.layerId());
        });
    }
    areaPick(frustum, clipPlanes, containedOnly) {
        const instanceIds = this.filterPickableInstances(this.boundingBoxManager.QueryFrustum(frustum, clipPlanes, containedOnly));
        return instanceIds.map(id => {
            this._geometry.instances(id, this.instance);
            return this.instance.entityId();
        });
    }
    pick(ray, frustum, clipPlanes) {
        const frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes);
        if (frustumPickIds.length === 0)
            return;
        const rayPickIds = this.pickBoundingBoxes(ray, clipPlanes);
        const pickIds = rayPickIds.concat(frustumPickIds);
        const pickIdsOrdered = this.orderBoundingBoxesByRayOrigin(ray, Array.from(new Set(pickIds)));
        let hits = [];
        const start = performance.now();
        for (const instanceId of pickIdsOrdered) {
            this._geometry.instances(instanceId, this.instance);
            this._geometry.definitions(this.instance.definitionId(), this.definition);
            const isMesh = this.geometryManager.getIsMesh(this.definition.type());
            // do not perform geometry picking if mesh bounds are not ray picked (early optimization)
            if (isMesh && !rayPickIds.includes(instanceId))
                continue;
            hits = hits.concat(this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, undefined, clipPlanes));
            //Avoid long calculation, reduce precision instead
            if (performance.now() - start > 400)
                break;
        }
        if (hits.length === 0)
            return;
        const highPriorityHits = hits.filter(h => this.entityState.getPickPriorityByHierarchy(h.entityId) === 1 /* TrimbimPickPriority.HIGH */);
        return highPriorityHits.length > 0 ? this.findClosestHit(highPriorityHits) : this.findClosestHit(hits);
    }
    pickSnapped(ray, frustum, snapTypes, clipPlanes) {
        const tolerance = 0.001;
        let hits = [];
        const mainHit = this.pick(ray, frustum, clipPlanes);
        if (!mainHit) {
            return this.pickSnappedEdges(ray, frustum, snapTypes, clipPlanes);
        }
        this._geometry.instances(mainHit.instanceId, this.instance);
        this._geometry.definitions(this.instance.definitionId(), this.definition);
        if (mainHit.normal) {
            if (mainHit.normal.dot(mainHit.point.clone().sub(ray.origin)) > 0)
                mainHit.normal.negate();
            this.facePlane.setFromNormalAndCoplanarPoint(mainHit.normal, mainHit.point.clone().sub(mainHit.normal.clone().multiplyScalar(tolerance)));
        }
        for (const snapType of snapTypes) {
            hits = hits.concat(this.pickGeometry(mainHit.instanceId, this.definition, this.instance, ray, frustum, snapType, clipPlanes));
        }
        const nonFaceHits = this.pickSnappedEdges(ray, frustum, snapTypes, clipPlanes);
        if (nonFaceHits)
            hits = hits.concat(nonFaceHits);
        if (!mainHit.normal)
            return hits;
        // Skip plane filtering for center line picks, as those are typically inside the geometry, behind the face plane
        return hits.filter(hit => (mainHit.instanceId === hit.instanceId && hit.snapType === 3 /* SnapType.CENTER_LINE */) || this.facePlane.distanceToPoint(hit.point) >= 0);
    }
    pickFollowLine = (() => {
        const instance = new GeometryInstance();
        const localRay = new Ray();
        const transform = new Matrix4();
        const inverseTransform = new Matrix4();
        return (entityId, ray, originPointId) => {
            let hit = undefined;
            let minRayDistSq = Infinity;
            const pointIterator = { originPointId, currentPointId: 0 };
            for (const instanceId of this.boundingBoxManager.getEntityInstanceIds(entityId)) {
                this._geometry.instances(instanceId, instance);
                TrimbimUtils.getTransform(instance, this.entities, this._geometry, transform);
                inverseTransform.copy(transform).invert();
                localRay.copy(ray).applyMatrix4(inverseTransform);
                const hitPoint = this.geometryManager.pickFollowLine(instanceId, localRay, pointIterator);
                if (!hitPoint?.point)
                    continue;
                const rayDistSq = localRay.distanceSqToPoint(hitPoint.point);
                if (rayDistSq < minRayDistSq) {
                    minRayDistSq = rayDistSq;
                    hit = hitPoint;
                    hit.entityId = entityId;
                    hit.point.applyMatrix4(transform);
                    hit.snapLineStart.applyMatrix4(transform);
                    hit.snapLineEnd.applyMatrix4(transform);
                }
            }
            return hit;
        };
    })();
    pickSnappedEdges(ray, frustum, snapTypes, clipPlanes) {
        let hits = [];
        if (snapTypes.includes(1 /* SnapType.LINE */) || snapTypes.includes(2 /* SnapType.POINT */)) {
            let frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes);
            if (frustumPickIds.length > 10) // take only closest bounding boxes.
                frustumPickIds = this.orderBoundingBoxesByRayOrigin(ray, frustumPickIds, 10);
            const startTime = performance.now();
            for (const instanceId of frustumPickIds) {
                this._geometry.instances(instanceId, this.instance);
                this._geometry.definitions(this.instance.definitionId(), this.definition);
                for (const snapType of snapTypes) {
                    if (snapType === 1 /* SnapType.LINE */ || snapType === 2 /* SnapType.POINT */)
                        hits = hits.concat(this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, snapType, clipPlanes));
                }
                // avoid long calculation, reduce precision instead
                if (performance.now() - startTime > 400)
                    break;
            }
        }
        if (hits.length === 0)
            return;
        for (const hit of hits) {
            hit.distanceSqToRay = ray.distanceSqToPoint(hit.point);
        }
        return hits;
    }
    pickBoundingBoxes(shape, clipPlanes) {
        const instanceIds = shape instanceof Ray ?
            this.boundingBoxManager.QueryRay(shape, clipPlanes) :
            this.boundingBoxManager.QueryFrustum(shape, clipPlanes);
        return this.filterPickableInstances(instanceIds);
    }
    orderBoundingBoxesByRayOrigin(ray, boundingBoxIds, maxLength) {
        const distances = new Array(boundingBoxIds.length);
        const p = new Vector3();
        for (let i = 0; i < boundingBoxIds.length; i++) {
            const bb = this.boundingBoxManager.getTransformedBoundingBox(boundingBoxIds[i]);
            ray.intersectBox(bb, p);
            distances[i] = p.distanceToSquared(ray.origin);
        }
        const orderedIds = this.orderIdsByAssociatedValues(boundingBoxIds, distances);
        if (maxLength && orderedIds.length > maxLength)
            orderedIds.splice(maxLength);
        return orderedIds;
    }
    orderIdsByAssociatedValues(ids, values) {
        return Array.from(ids.keys()) // Indices 0,1,...,ids.length-1
            .sort((a, b) => values[a] - values[b]) // Sorted by value
            .map(i => ids[i]); // Mapped to id of index
    }
    findClosestHit(hits) {
        return hits.reduce((h1, h2) => {
            return (h1.distanceSqToRay && h2.distanceSqToRay) ?
                (h1.distanceSqToRay * 25 + h1.cameraDistanceSq) < (h2.distanceSqToRay * 25 + h2.cameraDistanceSq) ? h1 : h2 :
                h1.cameraDistanceSq < h2.cameraDistanceSq ? h1 : h2;
        });
    }
    pickGeometry = (() => {
        const localRay = new Ray();
        const localFrustum = new Frustum();
        const transform = new Matrix4();
        const inverseTransform = new Matrix4();
        const transformedPlanes = [];
        return (instanceId, definition, instance, ray, frustum, snapType, clipPlanes) => {
            TrimbimUtils.getTransform(instance, this.entities, this._geometry, transform);
            inverseTransform.copy(transform).invert();
            localRay.copy(ray).applyMatrix4(inverseTransform);
            FrustumHelper.transformFrustum(frustum, inverseTransform, localFrustum);
            transformedPlanes.length = 0;
            if (clipPlanes && clipPlanes.length > 0)
                transformedPlanes.push(...this.transformClipPlanes(clipPlanes, inverseTransform));
            let hitsPoints = this.geometryManager.pick(definition, instance.entityId(), snapType, localRay, localFrustum, transformedPlanes);
            if (hitsPoints && transformedPlanes.length > 0) {
                hitsPoints = hitsPoints.filter(hit => FrustumHelper.insideNonIntersectingPlanes(hit.point, transformedPlanes));
            }
            const hits = [];
            if (hitsPoints) {
                hitsPoints.forEach(h => {
                    const hit = h;
                    hit.point.applyMatrix4(transform);
                    if (hit.normal)
                        hit.normal.transformDirection(transform);
                    hit.instanceId = instanceId;
                    hit.entityId = instance.entityId();
                    hit.pickPriority = this.entityState.getPickPriorityByHierarchy(hit.entityId);
                    hit.cameraDistanceSq = ray.origin.distanceToSquared(hit.point);
                    if (!hit.snapType)
                        hit.snapType = snapType;
                    if (hit.snapLineStart)
                        hit.snapLineStart.applyMatrix4(transform);
                    if (hit.snapLineEnd)
                        hit.snapLineEnd.applyMatrix4(transform);
                    hits.push(hit);
                });
            }
            return hits;
        };
    })();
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
//# sourceMappingURL=PickManager.js.map