import { intersectBox } from "../Helpers/Utils";
import { Frustum, Matrix4, Plane, Ray, Raycaster, Vector2, Vector3 } from "three";
import { Caster } from "./Caster";
import { PickerCache } from "./PickerCache";
export class Picker {
    constructor(_camera, _models, _container, settings) {
        this._camera = _camera;
        this._models = _models;
        this._container = _container;
        this.settings = settings;
        this.cache = new PickerCache();
        this.createFrustumFromScreenRect = (() => {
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
                topLeft.set(topLeftPoint.x, topLeftPoint.y, 1).unproject(camera.value);
                topRight.set(bottomRightPoint.x, topLeftPoint.y, 1).unproject(camera.value);
                bottomLeft.set(topLeftPoint.x, bottomRightPoint.y, 1).unproject(camera.value);
                bottomRight.set(bottomRightPoint.x, bottomRightPoint.y, 1).unproject(camera.value);
                topLeftNear.set(topLeftPoint.x, topLeftPoint.y, 0).unproject(camera.value);
                bottomRightNear.set(bottomRightPoint.x, bottomRightPoint.y, 0).unproject(camera.value);
                top.setFromCoplanarPoints(topLeftNear, topLeft, topRight);
                right.setFromCoplanarPoints(bottomRightNear, topRight, bottomRight);
                bottom.setFromCoplanarPoints(bottomRightNear, bottomRight, bottomLeft);
                left.setFromCoplanarPoints(topLeftNear, bottomLeft, topLeft);
                camera.getWorldDirection(near.normal);
                near.constant = camera.position.length();
                far.normal = near.normal;
                far.constant = Infinity;
                return new Frustum(top, bottom, left, right, near, far);
            };
        })();
        _camera.subscribe(() => this.cache.clear());
    }
    setWorldBoundingBox(box) {
        this._worldBoundingBox = box;
    }
    createCaster(screenPosition) {
        const caster = new Caster();
        caster.screenPosition = screenPosition;
        const p = screenPositionToRayTracePoint(caster.screenPosition, this._container);
        caster.setFromCamera(p, this._camera.value);
        caster.frustum = this.createFrustumFromScreenPoint(caster.screenPosition, this.settings.snapDistance);
        return caster;
    }
    createFrustumFromScreenPoint(screenPoint, snapDistance) {
        return this.createFrustumFromScreenRect(screenPoint.clone().subScalar(snapDistance), screenPoint.clone().addScalar(snapDistance));
    }
    async pickForNavigation(screenPosition, dontWaitIfBusy = true) {
        const caster = this.createCaster(screenPosition);
        let intersection = await this.cache.execCached(screenPosition, undefined, 0 /* NAVIGATION */, async () => {
            return this.reduceIntersections(await this.pickAllModels(caster, undefined, dontWaitIfBusy));
        });
        // just pick bounding box if no object is picked or thread worker busy
        if (!intersection)
            intersection = this.pickOnWorldBoundingBox(caster);
        return intersection;
    }
    pick(screenPosition, models) {
        return this.cache.execCached(screenPosition, models, 1 /* NORMAL */, async () => {
            const caster = this.createCaster(screenPosition);
            return this.reduceIntersections(await this.pickAllModels(caster, models));
        });
    }
    async pickSnapped(screenPosition, snapTypes) {
        return this.cache.execCached(screenPosition, undefined, 2 /* SNAPPED */, async () => {
            const caster = this.createCaster(screenPosition);
            return this.reduceIntersections(await this.pickAllModelsSnapped(caster, snapTypes));
        });
    }
    async getIntersectionFromScreenRect(screenPointTopLeft, screenPointBottomRight) {
        const caster = new Caster();
        delete caster.ray;
        caster.frustum = this.createFrustumFromScreenRect(screenPointTopLeft, screenPointBottomRight);
        const picks = [];
        const models = this._models.getIterable();
        for (const model of models) {
            const m = model;
            if (m.isSelectable)
                picks.push(m.pickFrustum(caster));
        }
        let intersections = await Promise.all(picks);
        intersections = intersections.filter(item => !!item);
        return intersections;
    }
    async pickAllModels(caster, models, dontWaitIfBusy = false) {
        if (dontWaitIfBusy && this.pickerBusy)
            return;
        this.pickerBusy = true;
        const intersections = [];
        for (const model of models ? models : this._models.getIterable()) {
            const m = model;
            if (m.pick) {
                const intersection = await m.pick(caster);
                if (intersection)
                    intersections.push(intersection);
            }
        }
        this.pickerBusy = false;
        return intersections;
    }
    async pickAllModelsSnapped(caster, snapTypes) {
        if (this.pickerBusy)
            return;
        this.pickerBusy = true;
        const intersections = [];
        for (const model of this._models.getIterable()) {
            const m = model;
            if (m.pickSnapped) {
                const ins = await m.pickSnapped(caster, snapTypes);
                if (ins)
                    intersections.push(...ins);
            }
        }
        this.pickerBusy = false;
        return intersections;
    }
    reduceIntersections(intersections) {
        return !intersections || intersections.length === 0 ? undefined : intersections.reduce((a, b) => {
            const deltaDistance = a.distance - b.distance;
            const deltaPriority = (a.pickPriority ? a.pickPriority : 0) - (b.pickPriority ? b.pickPriority : 0);
            const deltaSnapType = (a.snapType ? a.snapType : 0) - (b.snapType ? b.snapType : 0);
            return (deltaPriority === 0 ? (deltaSnapType === 0 ? deltaDistance : -deltaSnapType) : -deltaPriority) < 0 ? a : b;
        });
    }
    pickOnWorldBoundingBox(caster) {
        const point = new Vector3();
        if (intersectBox(caster.ray, this._worldBoundingBox, point, true)) {
            const intersection = this.createEmptyIntersection(caster);
            intersection.point = point;
            return intersection;
        }
    }
    createEmptyIntersection(caster) {
        return {
            id: undefined,
            model: undefined,
            object: undefined,
            caster: caster
        };
    }
    getNearestModel() {
        let nearest;
        let shortest = Infinity;
        let distance;
        for (const box of this._models.boundingboxes) {
            distance = box.value.distanceToPoint(this._camera.position);
            if (shortest > distance) {
                shortest = distance;
                nearest = box.value;
            }
        }
        return { box: nearest, distance: shortest };
    }
}
const rayCaster = new Raycaster();
rayCaster.linePrecision = 0.01;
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
    const cameraWorldPos = new Vector3();
    const matrix4 = new Matrix4();
    return (point, camera, canvasWidth, canvasHeight) => {
        pos.copy(point);
        cameraWorldPos.copy(point);
        matrix4.getInverse(camera.matrixWorld);
        cameraWorldPos.applyMatrix4(matrix4);
        if (cameraWorldPos.z > 0) {
            return;
        }
        pos.project(camera);
        pos.x = ((pos.x + 1) * canvasWidth) / 2;
        pos.y = ((-pos.y + 1) * canvasHeight) / 2;
        camera.getWorldPosition(cameraWorldPos);
        pos.z = point.distanceTo(cameraWorldPos);
        return pos;
    };
})();
//# sourceMappingURL=Picker.js.map