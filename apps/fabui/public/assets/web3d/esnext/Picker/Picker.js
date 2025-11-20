import { Frustum, Plane, Ray, Raycaster, Vector2, Vector3 } from "three";
import { Caster } from "./Caster.js";
import { PickerCache } from "./PickerCache.js";
import { WebGPUGPUPicker } from "../Rendering/WebGPU/WebGPUGPUPicker.js";
import { WebGLGPUPicker } from "./WebGLGPUPicker.js";
import { frustumFromRay } from "../Helpers/common-utils.js";
export const NO_PICK_LAYER = 1;
export class Picker {
    _camera;
    _models;
    _container;
    settingsDispatcher;
    renderingManager;
    _worldBoundingBox;
    pickerBusy;
    cache = new PickerCache();
    facePlane = new Plane();
    gpuPicker;
    constructor(_camera, _models, _container, settingsDispatcher, renderingManager) {
        this._camera = _camera;
        this._models = _models;
        this._container = _container;
        this.settingsDispatcher = settingsDispatcher;
        this.renderingManager = renderingManager;
        _camera.subscribe(() => this.cache.clear());
        this.gpuPicker = renderingManager.isWebgpu() ?
            new WebGPUGPUPicker(this.renderingManager, _camera, _container, settingsDispatcher) :
            new WebGLGPUPicker(this.renderingManager, _camera, _container, settingsDispatcher);
    }
    setWorldBoundingBox(box) {
        this._worldBoundingBox = box;
    }
    createCaster(screenPosition) {
        const caster = new Caster();
        caster.screenPosition = screenPosition;
        const p = screenPositionToRayTracePoint(caster.screenPosition, this._container);
        caster.setFromCamera(p, this._camera);
        caster.snapDistance = this.settingsDispatcher.settings.snapDistance;
        caster.frustum = this.createFrustumFromScreenPoint(caster.screenPosition, caster.snapDistance);
        caster.layers.disable(NO_PICK_LAYER);
        return caster;
    }
    createFrustumFromScreenPoint(screenPoint, snapDistance) {
        return this.createFrustumFromScreenRect(screenPoint.clone().subScalar(snapDistance), screenPoint.clone().addScalar(snapDistance));
    }
    createFrustumFromScreenRect = (() => {
        const top = new Plane();
        const right = new Plane();
        const bottom = new Plane();
        const left = new Plane();
        const near = new Plane();
        const far = new Plane();
        const topLeft = new Vector3();
        const topRight = new Vector3();
        const bottomLeft = new Vector3();
        const bottomRight = new Vector3();
        const topLeftNear = new Vector3();
        const bottomRightNear = new Vector3();
        const topLeftPoint = new Vector2();
        const bottomRightPoint = new Vector2();
        return (screenPointTopLeft, screenPointBottomRight) => {
            screenPositionToRayTracePoint(screenPointTopLeft, this._container, topLeftPoint);
            screenPositionToRayTracePoint(screenPointBottomRight, this._container, bottomRightPoint);
            const camera = this._camera;
            topLeft.set(topLeftPoint.x, topLeftPoint.y, 1).unproject(camera);
            topRight.set(bottomRightPoint.x, topLeftPoint.y, 1).unproject(camera);
            bottomLeft.set(topLeftPoint.x, bottomRightPoint.y, 1).unproject(camera);
            bottomRight.set(bottomRightPoint.x, bottomRightPoint.y, 1).unproject(camera);
            topLeftNear.set(topLeftPoint.x, topLeftPoint.y, 0).unproject(camera);
            bottomRightNear.set(bottomRightPoint.x, bottomRightPoint.y, 0).unproject(camera);
            top.setFromCoplanarPoints(topLeftNear, topLeft, topRight);
            right.setFromCoplanarPoints(bottomRightNear, topRight, bottomRight);
            bottom.setFromCoplanarPoints(bottomRightNear, bottomRight, bottomLeft);
            left.setFromCoplanarPoints(topLeftNear, bottomLeft, topLeft);
            camera.getWorldDirection(near.normal);
            near.constant = camera.position.length();
            far.normal = near.normal;
            far.constant = Infinity;
            return new Frustum(top, bottom, left, right, far, near);
        };
    })();
    normalTowardsCamera(inn, caster) {
        // turn normal towards camera, in case double sided material was picked from the back side
        if (inn && inn.normal && inn.point &&
            inn.normal.dot(inn.point.clone().sub(caster.ray.origin)) > 0)
            inn.normal.negate();
        return inn;
    }
    pickNearestModelCenter(screenPosition) {
        const caster = this.createCaster(screenPosition);
        let model;
        const center = new Vector3();
        let minDist = Infinity;
        for (const m of this._models.getModels()) {
            if (m.getModelBoundingBox().isEmpty())
                continue;
            m.getModelBoundingBox().getCenter(center);
            const dist = caster.ray.distanceSqToPoint(center);
            if (dist < minDist) {
                minDist = dist;
                model = m;
            }
        }
        return model ? model.getModelBoundingBox().getCenter(center) : undefined;
    }
    /**
     * Pick the scene for navigation, when only an intersection point is required.
     */
    async pickForNavigation(screenPosition) {
        const caster = this.createCaster(screenPosition);
        const results = [];
        for (const model of this._models.getModels()) {
            const m = model;
            if (m.pickNavigation) {
                const ii = m.pickNavigation(caster);
                if (ii)
                    results.push(ii);
            }
        }
        const gpuResult = await this.gpuPicker.pick(screenPosition);
        if (gpuResult.point && gpuResult.tolerance) {
            results.push({
                point: gpuResult.point,
                distance: caster.ray.origin.distanceTo(gpuResult.point),
                distanceToRay: 0
            });
        }
        if (results.length > 0) {
            return this.reduceIntersections(results).point;
        }
        // nothing was picked, use gpu pick result calculated on whole screen
        if (gpuResult.tolerance === 0 && gpuResult.point) {
            return gpuResult.point;
        }
    }
    pick(screenPosition, models) {
        return this.cache.execCached(screenPosition, models, 0 /* PickComplexity.NORMAL */, async () => {
            const caster = this.createCaster(screenPosition);
            return this.normalTowardsCamera(this.reduceIntersections(await this.pickAllModels(caster, models)), caster);
        });
    }
    async pickSnapped(screenPosition, snapTypes) {
        const tolerance = 0.01;
        const intersection = await this.cache.execCached(screenPosition, undefined, 1 /* PickComplexity.SNAPPED */, async () => {
            const caster = this.createCaster(screenPosition);
            let intersections = await this.pickAllModelsSnapped(caster, snapTypes);
            // if we have a face hit, filter out all points behind this face
            if (intersections && intersections.length) {
                // TODO: use GPU pick instead
                const faceIntersection = this.normalTowardsCamera(this.reduceIntersections((await this.pickAllModels(caster, undefined)).filter(inn => !!inn.normal)), caster);
                if (faceIntersection) {
                    this.facePlane.setFromNormalAndCoplanarPoint(faceIntersection.normal, faceIntersection.point.sub(faceIntersection.normal.clone().multiplyScalar(tolerance)));
                    // Skip plane filtering for center line picks, as those are typically inside the geometry, behind the face plane
                    intersections = intersections.filter(inn => !inn.model || (inn.model.modelId === faceIntersection.model.modelId && inn.snapType === 3 /* SnapType.CENTER_LINE */) || this.facePlane.distanceToPoint(inn.point) >= 0);
                }
            }
            return this.normalTowardsCamera(this.reduceIntersections(intersections), caster);
        });
        // Filter cached interesction with unwanted snap type
        // TODO: avoid caching unwanted snap types, instead of filtering (cache each model separately maybe?)
        return (intersection && snapTypes.includes(intersection.snapType)) ? intersection : null;
    }
    async getIntersectionFromScreenRect(screenPointTopLeft, screenPointBottomRight, excludeIntersected = false) {
        const caster = new Caster();
        delete caster.ray;
        caster.frustum = this.createFrustumFromScreenRect(screenPointTopLeft, screenPointBottomRight);
        const picks = [];
        const models = this._models.getModels();
        for (const model of models) {
            const m = model;
            if (m.isSelectable)
                picks.push(m.areaPick(caster, excludeIntersected));
        }
        let intersections = await Promise.all(picks);
        intersections = intersections.filter(item => !!item);
        return intersections;
    }
    async pickRay(ray, models) {
        const caster = new Caster();
        caster.ray = ray;
        caster.frustum = new Frustum();
        frustumFromRay(caster.frustum, caster.ray);
        return this.normalTowardsCamera(this.reduceIntersections(await this.pickAllModels(caster, models)), caster);
    }
    async pickAllModels(caster, models) {
        const promises = [];
        for (const model of models ? models : this._models.getModels()) {
            const m = model;
            if (m.pick)
                promises.push(m.pick(caster));
        }
        const intersections = await Promise.all(promises);
        return intersections.filter(i => !!i);
    }
    async pickAllModelsSnapped(caster, snapTypes) {
        this.pickerBusy = true;
        const promises = [];
        for (const model of this._models.getModels()) {
            const m = model;
            if (m.pickSnapped)
                promises.push(m.pickSnapped(caster, snapTypes));
        }
        const ins = await Promise.all(promises);
        this.pickerBusy = false;
        return ins.flat().filter(i => !!i);
    }
    reduceIntersections(intersections) {
        return !intersections || intersections.length === 0 ? undefined : intersections.reduce((a, b) => {
            // when comparing edges or points that are closer than all the faces, compare by distance to ray not distance to ray origin.
            const deltaDistance = (a.distanceToRay !== undefined && b.distanceToRay !== undefined) ?
                (a.distanceToRay * 5 + a.distance) - (b.distanceToRay * 5 + b.distance) :
                a.distance - b.distance;
            const deltaPriority = (a.pickPriority ?? 0) - (b.pickPriority ?? 0);
            const deltaSnapType = (a.snapType ?? 0) - (b.snapType ?? 0);
            return (deltaPriority === 0 ? (deltaSnapType === 0 ? deltaDistance : -deltaSnapType) : -deltaPriority) <= 0 ? a : b;
        });
    }
    dispose() {
        this.gpuPicker.dispose();
    }
}
const rayCaster = new Raycaster();
export function screenPositionToRay(point, container, camera, out = new Ray()) {
    rayCaster.setFromCamera(screenPositionToRayTracePoint(point, container), camera);
    return out.copy(rayCaster.ray);
}
export function screenPositionToRayTracePoint(point, container, out = new Vector2()) {
    const dimensions = container.getBoundingClientRect();
    out.x = ((point.x - dimensions.left) / container.clientWidth) * 2 - 1;
    out.y = -((point.y - dimensions.top) / container.clientHeight) * 2 + 1;
    return out;
}
export const worldToScreenPoint = (() => {
    const pos = new Vector3();
    return (point, camera, canvasWidth, canvasHeight) => {
        pos.copy(point).applyMatrix4(camera.matrixWorldInverse);
        if (pos.z > 0) // point behind camera
            return;
        pos.applyMatrix4(camera.projectionMatrix);
        pos.x = ((pos.x + 1) * canvasWidth) / 2;
        pos.y = ((-pos.y + 1) * canvasHeight) / 2;
        return pos;
    };
})();
//# sourceMappingURL=Picker.js.map