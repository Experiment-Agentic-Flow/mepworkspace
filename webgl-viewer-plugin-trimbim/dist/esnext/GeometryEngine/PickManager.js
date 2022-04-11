import { Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils";
import { FrustumHelper } from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
import { GeometryDefinition, GeometryInstance, GeometryType as TrimbimGeometryType } from "../TrimBim_generated";
export class PickManager {
    constructor(model, boundingBoxManager, geometryManager, entityState, layerManager) {
        this.boundingBoxManager = boundingBoxManager;
        this.geometryManager = geometryManager;
        this.entityState = entityState;
        this.layerManager = layerManager;
        this.instance = new GeometryInstance();
        this.definition = new GeometryDefinition();
        this.backClipPlanePosition = new Vector3();
        this.backClipPlane = new Plane();
        this.pickOnLine = (() => {
            const instance = new GeometryInstance();
            const localRay = new Ray();
            const transform = new Matrix4();
            const inverseTransform = new Matrix4();
            return (entityId, ray) => {
                let hit = undefined;
                let minRayDistSq = Infinity;
                for (const instanceId of this.boundingBoxManager.getEntityInstanceIds(entityId)) {
                    this._geometry.instances(instanceId, instance);
                    TrimbimUtils.getTransform(instance, this.entities, this._geometry, transform);
                    inverseTransform.copy(transform).invert();
                    localRay.copy(ray).applyMatrix4(inverseTransform);
                    const hitPoint = this.geometryManager.pickOnLine(instanceId, localRay);
                    if (!hitPoint)
                        continue;
                    const rayDistSq = localRay.distanceSqToPoint(hitPoint.point);
                    if (rayDistSq < minRayDistSq) {
                        minRayDistSq = rayDistSq;
                        hit = hitPoint;
                        hit.instanceId = instanceId;
                        hit.entityId = entityId;
                        hit.point.applyMatrix4(transform);
                        hit.snapLineStart.applyMatrix4(transform);
                        hit.snapLineEnd.applyMatrix4(transform);
                    }
                }
                return hit;
            };
        })();
        this.pickGeometry = (() => {
            const localRay = new Ray();
            const localFrustum = new Frustum();
            const transform = new Matrix4();
            const inverseTransform = new Matrix4();
            return (instanceId, definition, instance, ray, frustum, snapType, clipPlanes) => {
                TrimbimUtils.getTransform(instance, this.entities, this._geometry, transform);
                inverseTransform.copy(transform).invert();
                localRay.copy(ray).applyMatrix4(inverseTransform);
                FrustumHelper.transformFrustum(frustum, inverseTransform, localFrustum);
                let hitsPoints = this.geometryManager.pick(definition, snapType, localRay, localFrustum);
                if (hitsPoints && clipPlanes && clipPlanes.length > 0) {
                    const transformedPlanes = this.transformClipPlanes(clipPlanes, inverseTransform);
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
        this._geometry = model.geometry();
        this.entities = model.entities();
    }
    filterPickableInstances(instanceIds, ignorePriority = false) {
        return instanceIds.filter(instanceId => {
            this._geometry.instances(instanceId, this.instance);
            return this.entityState.isVisibleByHierarchy(this.instance.entityId()) &&
                (ignorePriority || this.entityState.getPickPriorityByHierarchy(this.instance.entityId()) !== 2 /* NO_PICK */) &&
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
    pick(ray, frustum, clipPlanes, navigation = false) {
        let frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes, navigation);
        if (frustumPickIds.length === 0)
            return;
        const rayPickIds = this.pickBoundingBoxes(ray, clipPlanes, navigation);
        if (frustumPickIds.length > 100) {
            frustumPickIds = rayPickIds.length > 0 ? rayPickIds : this.orderBoundingBoxesByRayOrigin(ray, frustumPickIds, 100);
        }
        const hits = [];
        for (const instanceId of frustumPickIds) {
            this._geometry.instances(instanceId, this.instance);
            this._geometry.definitions(this.instance.definitionId(), this.definition);
            const isMesh = this.geometryManager.getIsMesh(this.definition.type());
            // do not perform geometry picking if mesh bounds are not ray picked (early optimization)
            if (isMesh && !rayPickIds.includes(instanceId))
                continue;
            hits.push(...this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, undefined, clipPlanes));
        }
        // pick bounding boxes for navigation
        if (navigation && hits.length === 0) {
            for (const instanceId of frustumPickIds) {
                const hit = this.pickBoundingBox(instanceId, ray);
                if (hit)
                    hits.push(hit);
            }
        }
        if (hits.length === 0)
            return;
        const highPriorityHits = hits.filter(h => this.entityState.getPickPriorityByHierarchy(h.entityId) === 1 /* HIGH */);
        return highPriorityHits.length > 0 ? this.findClosestHit(highPriorityHits) : this.findClosestHit(hits);
    }
    pickSnapped(ray, frustum, snapTypes, clipPlanes) {
        const tolerance = 0.001;
        const hits = [];
        const planes = [];
        if (clipPlanes)
            planes.push(...clipPlanes);
        const mainHit = this.pick(ray, frustum, clipPlanes);
        if (!mainHit) {
            return this.pickSnappedEdges(ray, frustum, snapTypes, clipPlanes);
        }
        this._geometry.instances(mainHit.instanceId, this.instance);
        this._geometry.definitions(this.instance.definitionId(), this.definition);
        // TODO: this code is very similar to Picker.pickSnapped, unify?
        // use mainHit to create a clip plane that will prevent edges or points behind it from being selected
        if (mainHit && mainHit.normal && this.definition.type() !== TrimbimGeometryType.SweptDiskSolid) {
            this.backClipPlanePosition = mainHit.point.clone().sub(mainHit.normal.clone().multiplyScalar(tolerance));
            this.backClipPlane.setFromNormalAndCoplanarPoint(mainHit.normal, this.backClipPlanePosition);
            planes.push(this.backClipPlane);
        }
        for (const snapType of snapTypes) {
            hits.push(...this.pickGeometry(mainHit.instanceId, this.definition, this.instance, ray, frustum, snapType, planes));
        }
        const nonFaceHits = this.pickSnappedEdges(ray, frustum, snapTypes, planes);
        if (!nonFaceHits)
            return hits;
        return hits.concat(nonFaceHits);
    }
    pickSnappedEdges(ray, frustum, snapTypes, clipPlanes) {
        const hits = [];
        if (snapTypes.includes(1 /* LINE */) || snapTypes.includes(2 /* POINT */)) {
            let frustumPickIds = this.pickBoundingBoxes(frustum, clipPlanes);
            if (frustumPickIds.length > 10) // take only closest bounding boxes.
                frustumPickIds = this.orderBoundingBoxesByRayOrigin(ray, frustumPickIds, 10);
            for (const instanceId of frustumPickIds) {
                this._geometry.instances(instanceId, this.instance);
                this._geometry.definitions(this.instance.definitionId(), this.definition);
                for (const snapType of snapTypes) {
                    if (snapType !== 0 /* FACE */)
                        hits.push(...this.pickGeometry(instanceId, this.definition, this.instance, ray, frustum, snapType, clipPlanes));
                }
            }
        }
        if (hits.length === 0)
            return;
        for (const hit of hits) {
            hit.distanceSqToRay = ray.distanceSqToPoint(hit.point);
        }
        return hits;
    }
    pickBoundingBoxes(shape, clipPlanes, ignorePriority = false) {
        const instanceIds = shape instanceof Ray ?
            this.boundingBoxManager.QueryRay(shape, clipPlanes) :
            this.boundingBoxManager.QueryFrustum(shape, clipPlanes);
        return this.filterPickableInstances(instanceIds, ignorePriority);
    }
    orderBoundingBoxesByRayOrigin(ray, boundingBoxIds, maxLength) {
        const distances = [];
        for (const id of boundingBoxIds) {
            const bb = this.boundingBoxManager.getTransformedBoundingBox(id);
            distances.push(bb.distanceToPoint(ray.origin));
        }
        const orderedIds = this.orderIdsByAssociatedValues(boundingBoxIds, distances);
        if (maxLength && orderedIds.length > maxLength)
            orderedIds.splice(maxLength);
        return orderedIds;
    }
    orderIdsByAssociatedValues(ids, values) {
        return [...ids.keys()] // Indices 0,1,...,ids.length-1
            .sort((a, b) => values[a] - values[b]) // Sorted by value
            .map(i => ids[i]); // Mapped to id of index
    }
    findClosestHit(hits) {
        return hits.reduce((h1, h2) => {
            return (h1.distanceSqToRay && h2.distanceSqToRay) ?
                (h1.distanceSqToRay / h1.cameraDistanceSq) < (h2.distanceSqToRay / h2.cameraDistanceSq) ? h1 : h2 :
                h1.cameraDistanceSq < h2.cameraDistanceSq ? h1 : h2;
        });
    }
    pickBoundingBox(instanceId, ray) {
        const box = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        this._geometry.instances(instanceId, this.instance);
        const entityId = this.instance.entityId();
        const point = new Vector3();
        const rayDistSq = distanceSqRayToBox(ray, box, point);
        // return empty if ray intersects box or box is behind ray origin, geometry pick will be used instead
        if (rayDistSq === 0 || point.equals(ray.origin))
            return;
        return {
            point: point,
            instanceId: instanceId,
            entityId: entityId,
            snapGeometryType: 0 /* MESH */,
            pickPriority: this.entityState.getPickPriorityByHierarchy(entityId),
            distanceSqToRay: rayDistSq,
            cameraDistanceSq: ray.origin.distanceToSquared(point)
        };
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
const seg1 = new Vector3();
const seg2 = new Vector3();
const segHit = new Vector3();
export function distanceSqRayToBox(ray, box, point) {
    if (ray.intersectBox(box, point))
        return 0;
    let distSq = Infinity;
    const calcClosest = (x1, y1, z1, x2, y2, z2) => {
        seg1.set(x1, y1, z1);
        seg2.set(x2, y2, z2);
        const dSq = ray.distanceSqToSegment(seg1, seg2, segHit);
        if (dSq < distSq) {
            distSq = dSq;
            point.copy(segHit);
        }
    };
    /*
      5____4
    1/___0/|
    | 6__|_7
    2/___3/

    0: max.x, max.y, max.z
    1: min.x, max.y, max.z
    2: min.x, min.y, max.z
    3: max.x, min.y, max.z
    4: max.x, max.y, min.z
    5: min.x, max.y, min.z
    6: min.x, min.y, min.z
    7: max.x, min.y, min.z
    */
    const max = box.max;
    const min = box.min;
    calcClosest(max.x, max.y, max.z, min.x, max.y, max.z); // 0-1
    calcClosest(min.x, max.y, max.z, min.x, min.y, max.z); // 1-2
    calcClosest(min.x, min.y, max.z, max.x, min.y, max.z); // 2-3
    calcClosest(max.x, min.y, max.z, max.x, max.y, max.z); // 3-0
    calcClosest(max.x, max.y, min.z, min.x, max.y, min.z); // 4-5
    calcClosest(min.x, max.y, min.z, min.x, min.y, min.z); // 5-6
    calcClosest(min.x, min.y, min.z, max.x, min.y, min.z); // 6-7
    calcClosest(max.x, min.y, min.z, max.x, max.y, min.z); // 7-4
    calcClosest(max.x, max.y, max.z, max.x, max.y, min.z); // 0-4
    calcClosest(min.x, max.y, max.z, min.x, max.y, min.z); // 1-5
    calcClosest(min.x, min.y, max.z, min.x, min.y, min.z); // 2-6
    calcClosest(max.x, min.y, max.z, max.x, min.y, min.z); // 3-7
    return distSq;
}
//# sourceMappingURL=PickManager.js.map