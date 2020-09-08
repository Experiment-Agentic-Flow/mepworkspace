import { intersectBox } from "../Helpers/Utils";
import { Box3, Camera, Frustum, Matrix4, Plane, Ray, Raycaster, Vector2, Vector3 } from "three";
import { IIntersection, SnapType } from "./IIntersection";
import { Models } from "../Models";
import { Caster } from "./Caster";
import { CameraSubject } from "../CameraSubject";
import { Settings } from "../Settings";
import { Model, PickableModel, SelectableModel, SnappedPickableModel } from "../Model";
import { PickComplexity, PickerCache } from "./PickerCache";

export class Picker {
    private _worldBoundingBox: Box3;
    pickerBusy: boolean;
    private cache = new PickerCache();

    constructor(
        private _camera: CameraSubject,
        private _models: Models,
        private _container: HTMLElement,
        private settings: Settings
    ) {
        _camera.subscribe(() => this.cache.clear());
    }

    public setWorldBoundingBox(box: Box3): void {
        this._worldBoundingBox = box;
    }

    private createCaster(screenPosition: Vector2): Caster {
        const caster = new Caster();
        caster.screenPosition = screenPosition;
        const p = screenPositionToRayTracePoint(caster.screenPosition, this._container);
        caster.setFromCamera(p, this._camera.value);
        caster.frustum = this.createFrustumFromScreenPoint(caster.screenPosition, this.settings.snapDistance);
        return caster;
    }

    private createFrustumFromScreenPoint(screenPoint: Vector2, snapDistance: number): Frustum {
        return this.createFrustumFromScreenRect(screenPoint.clone().subScalar(snapDistance), screenPoint.clone().addScalar(snapDistance));
    }

    private createFrustumFromScreenRect = (() => {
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

        return (screenPointTopLeft: Vector2, screenPointBottomRight: Vector2): Frustum => {
            screenPositionToRayTracePoint(screenPointTopLeft, this._container, topLeftPoint);
            screenPositionToRayTracePoint(screenPointBottomRight, this._container, bottomRightPoint);

            const camera = this._camera;
            topLeft.set(topLeftPoint.x, topLeftPoint.y, 1).unproject(camera.value);
            topRight.set(bottomRightPoint.x, topLeftPoint.y, 1).unproject(camera.value);
            bottomLeft.set(topLeftPoint.x, bottomRightPoint.y, 1).unproject(camera.value);
            bottomRight.set(bottomRightPoint.x, bottomRightPoint.y, 1).unproject(camera.value);

            topLeftNear.set(topLeftPoint.x, topLeftPoint.y, 0).unproject(camera.value);
            bottomRightNear.set(bottomRightPoint.x, bottomRightPoint.y, 0).unproject(camera.value);

            top.setFromCoplanarPoints(topLeftNear, topLeft , topRight);
            right.setFromCoplanarPoints(bottomRightNear, topRight , bottomRight);
            bottom.setFromCoplanarPoints(bottomRightNear, bottomRight , bottomLeft);
            left.setFromCoplanarPoints(topLeftNear, bottomLeft , topLeft);

            camera.getWorldDirection(near.normal);
            near.constant = camera.position.length();
            far.normal = near.normal;
            far.constant = Infinity;

            return new Frustum(top, bottom, left, right, near, far);
        };
    })();

    async pickForNavigation(screenPosition: Vector2, dontWaitIfBusy: boolean = true): Promise<IIntersection> {
        const caster = this.createCaster(screenPosition);
        let intersection = await this.cache.execCached(screenPosition, undefined, PickComplexity.NAVIGATION, async () => {
            return this.reduceIntersections(await this.pickAllModels(caster, undefined, dontWaitIfBusy));
        });
        // just pick bounding box if no object is picked or thread worker busy
        if (!intersection)
            intersection = this.pickOnWorldBoundingBox(caster);
        return intersection;
    }

    pick(screenPosition: Vector2, models: Model[]): Promise<IIntersection> {
        return this.cache.execCached(screenPosition, models, PickComplexity.NORMAL, async () => {
            const caster = this.createCaster(screenPosition);
            return this.reduceIntersections(await this.pickAllModels(caster, models));
        });
    }

    async pickSnapped(screenPosition: Vector2, snapTypes: SnapType[]): Promise<IIntersection> {
        return this.cache.execCached(screenPosition, undefined, PickComplexity.SNAPPED, async () => {
            const caster = this.createCaster(screenPosition);
            return this.reduceIntersections(await this.pickAllModelsSnapped(caster, snapTypes));
        });
    }

    public async getIntersectionFromScreenRect(screenPointTopLeft: Vector2, screenPointBottomRight: Vector2): Promise<IIntersection[]> {
        const caster = new Caster();
        delete caster.ray;
        caster.frustum = this.createFrustumFromScreenRect(screenPointTopLeft, screenPointBottomRight);
        const picks = [];
        const models = this._models.getIterable();

        for (const model of models) {
            const m = model as Model & SelectableModel;
            if (m.isSelectable) picks.push(m.pickFrustum(caster));
        }

        let intersections: (IIntersection)[] = await Promise.all(picks);
        intersections = intersections.filter(item => !!item);

        return intersections;
    }

    private async pickAllModels(caster: Caster, models: Model[], dontWaitIfBusy: boolean = false): Promise<IIntersection[]> {
        if (dontWaitIfBusy && this.pickerBusy) return;
        this.pickerBusy = true;

        const intersections: IIntersection[] = [];
        for (const model of models ? models : this._models.getIterable()) {
            const m = model as Model & PickableModel;
            if (m.pick) {
                const intersection = await m.pick(caster);
                if (intersection) intersections.push(intersection);
            }
        }

        this.pickerBusy = false;
        return intersections;
    }

    private async pickAllModelsSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]> {
        if (this.pickerBusy) return;
        this.pickerBusy = true;

        const intersections: IIntersection[] = [];
        for (const model of this._models.getIterable()) {
            const m = model as Model & SnappedPickableModel;
            if (m.pickSnapped) {
                const ins = await m.pickSnapped(caster, snapTypes);
                if (ins) intersections.push(...ins);
            }
        }

        this.pickerBusy = false;
        return intersections;
    }

    private reduceIntersections(intersections: IIntersection[]): IIntersection {
        return !intersections || intersections.length === 0 ? undefined : intersections.reduce((a, b) => {
            const deltaDistance = a.distance - b.distance;
            const deltaPriority = (a.pickPriority ? a.pickPriority : 0) - (b.pickPriority ? b.pickPriority : 0);
            const deltaSnapType = (a.snapType ? a.snapType : 0) - (b.snapType ? b.snapType : 0);
            return (deltaPriority === 0 ? (deltaSnapType === 0 ? deltaDistance : -deltaSnapType) : -deltaPriority) < 0 ? a : b;
        });
    }

    private pickOnWorldBoundingBox(caster: Caster): IIntersection {
        const point = new Vector3();

        if (intersectBox(caster.ray, this._worldBoundingBox, point, true)) {
            const intersection = this.createEmptyIntersection(caster);
            intersection.point = point;
            return intersection;
        }
    }

    private createEmptyIntersection(caster: Caster): IIntersection {
        return {
            id: undefined,
            model: undefined,
            object: undefined,
            caster: caster
        };
    }

    public getNearestModel(): { box: Box3; distance: number } {
        let nearest: Box3;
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
export function screenPositionToRay(point: { x: number; y: number }, container: HTMLElement, camera: Camera, out: Ray = new Ray()): Ray {
    rayCaster.setFromCamera(screenPositionToRayTracePoint(point, container), camera);
    return out.copy(rayCaster.ray);
}

export function screenPositionToRayTracePoint(point: { x: number; y: number }, container: HTMLElement, out: Vector2 = new Vector2()): Vector2 {
    const dimensions = container.getBoundingClientRect();
    out.x = ((point.x - dimensions.left) / container.clientWidth) * 2 - 1;
    out.y = -((point.y - dimensions.top) / container.clientHeight) * 2 + 1;
    return out;
}

export const worldToScreenPoint = (() => {
    const pos = new Vector3();
    const cameraWorldPos = new Vector3();
    const matrix4 = new Matrix4();

    return (point: Vector3, camera: Camera, canvasWidth: number, canvasHeight: number) => {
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
