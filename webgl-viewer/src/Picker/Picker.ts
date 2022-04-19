import {Box3, Camera, Frustum, Plane, Ray, Raycaster, Vector2, Vector3} from "three";
import {IIntersection} from "./IIntersection";
import {Models} from "../Models";
import {Caster} from "./Caster";
import {WVCamera} from "../Rendering/WVCamera";
import {Model, PickableModel, SelectableModel, SnappedPickableModel} from "../Model";
import {PickComplexity, PickerCache} from "./PickerCache";
import {Settings, SnapType} from "../common";
import {SettingsDispatcher} from "../SettingsDispatcher";
import {RenderingManager} from "../Rendering/RenderingManager";
import {GPUPicker} from "./GPUPicker";

export class Picker {
    private _worldBoundingBox: Box3;
    pickerBusy: boolean;
    private cache = new PickerCache();
    private backClipPlane = new Plane();
    private gpuPicker: GPUPicker;

    constructor(
        private _camera: WVCamera,
        private _models: Models,
        private _container: HTMLElement,
        private settingsDispatcher: SettingsDispatcher<Settings>,
        private renderingManager: RenderingManager,
    ) {
        _camera.subscribe(() => this.cache.clear());
        this.gpuPicker = new GPUPicker(this.renderingManager, _camera, _container, settingsDispatcher);
    }

    public setWorldBoundingBox(box: Box3): void {
        this._worldBoundingBox = box;
    }

    private createCaster(screenPosition: Vector2, snapDistance: number): Caster {
        const caster = new Caster();
        caster.screenPosition = screenPosition;
        const p = screenPositionToRayTracePoint(caster.screenPosition, this._container);
        caster.setFromCamera(p, this._camera);
        caster.frustum = this.createFrustumFromScreenPoint(caster.screenPosition, snapDistance);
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

    private normalTowardsCamera(inn: IIntersection, caster: Caster): IIntersection {
        // turn normal towards camera, in case double sided material was picked from the back side
        if (inn && inn.normal && inn.point &&
            inn.normal.dot(inn.point.clone().sub(caster.ray.origin)) > 0) inn.normal.negate();
        return inn;
    }

    /**
     * Pick the scene for navigation, when only an intersection point is required.
     */
    pickForNavigation(screenPosition: Vector2): Vector3 | undefined {
        return this.gpuPicker.pick(screenPosition);
    }

    pick(screenPosition: Vector2, models: Model[]): Promise<IIntersection> {
        return this.cache.execCached(screenPosition, models, PickComplexity.NORMAL, async () => {
            const caster = this.createCaster(screenPosition, this.settingsDispatcher.settings.snapDistance);
            return this.normalTowardsCamera(this.reduceIntersections(await this.pickAllModels(caster, models)), caster);
        });
    }

    async pickSnapped(screenPosition: Vector2, snapTypes: SnapType[]): Promise<IIntersection> {
        const intersection = await this.cache.execCached(screenPosition, undefined, PickComplexity.SNAPPED, async () => {
            const caster = this.createCaster(screenPosition, this.settingsDispatcher.settings.snapDistance);
            let intersections = await this.pickAllModelsSnapped(caster, snapTypes);

            // TODO: this code is very similar to PickManager.pickSnapped, unify?
            // if we have a face hit, filter out all points behind this face
            if (intersections) {
                // TODO: use GPU pick instead
                const faceIntersection = this.normalTowardsCamera(this.reduceIntersections((await this.pickAllModels(caster, undefined)).filter(inn => !!inn.normal)), caster);
                if (faceIntersection) {
                    this.backClipPlane.setFromNormalAndCoplanarPoint(faceIntersection.normal, faceIntersection.point);
                    intersections = intersections.filter(inn => this.backClipPlane.distanceToPoint(inn.point) >= 0);
                }
            }
            return this.normalTowardsCamera(this.reduceIntersections(intersections), caster);
        });
        // Filter cached interesction with unwanted snap type
        return (intersection && snapTypes.includes(intersection.snapType)) ? intersection : null;
    }

    public async getIntersectionFromScreenRect(screenPointTopLeft: Vector2, screenPointBottomRight: Vector2, excludeIntersected: boolean = false): Promise<IIntersection[]> {
        const caster = new Caster();
        delete caster.ray;
        caster.frustum = this.createFrustumFromScreenRect(screenPointTopLeft, screenPointBottomRight);
        const picks = [];
        const models = this._models.getIterable();

        for (const model of models) {
            const m = model as Model & SelectableModel;
            if (m.isSelectable) picks.push(m.areaPick(caster, excludeIntersected));
        }

        let intersections: (IIntersection)[] = await Promise.all(picks);
        intersections = intersections.filter(item => !!item);

        return intersections;
    }

    private async pickAllModels(caster: Caster, models: Model[]): Promise<IIntersection[]> {
        const promises: Array<Promise<IIntersection>> = [];
        for (const model of models ? models : this._models.getIterable()) {
            const m = model as Model & PickableModel;
            if (m.pick)
                promises.push(m.pick(caster));
        }
        const intersections = await Promise.all(promises);
        return intersections.filter(i => !!i);
    }

    private async pickAllModelsSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]> {
        this.pickerBusy = true;

        const promises: Array<Promise<IIntersection[]>> = [];
        for (const model of this._models.getIterable()) {
            const m = model as Model & SnappedPickableModel;
            if (m.pickSnapped)
                promises.push(m.pickSnapped(caster, snapTypes));
        }
        const ins = await Promise.all(promises);

        this.pickerBusy = false;
        return ins.flat().filter(i => !!i);
    }

    private reduceIntersections(intersections: IIntersection[]): IIntersection {
        return !intersections || intersections.length === 0 ? undefined : intersections.reduce((a, b) => {
            // when comparing edges or points that are closer than all the faces, compare by distance to ray not distance to ray origin.
            const deltaDistance = (a.distanceToRay !== undefined && b.distanceToRay !== undefined) ?
                (a.distanceToRay / a.distance) - (b.distanceToRay / b.distance) :
                a.distance - b.distance;
            const deltaPriority = (a.pickPriority !== undefined ? a.pickPriority : 0) - (b.pickPriority ? b.pickPriority : 0);
            const deltaSnapType = (a.snapType !== undefined ? a.snapType : 0) - (b.snapType ? b.snapType : 0);

            return (deltaPriority === 0 ? (deltaSnapType === 0 ? deltaDistance : -deltaSnapType) : -deltaPriority) < 0 ? a : b;
        });
    }
}

const rayCaster = new Raycaster();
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

    return (point: Vector3, camera: Camera, canvasWidth: number, canvasHeight: number) => {
        pos.copy(point).applyMatrix4(camera.matrixWorldInverse);
        if (pos.z > 0) // point behind camera
            return;

        pos.applyMatrix4(camera.projectionMatrix);
        pos.x = ((pos.x + 1) * canvasWidth) / 2;
        pos.y = ((-pos.y + 1) * canvasHeight) / 2;

        return pos;
    };
})();
