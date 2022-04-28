import {
    PointerInput,
    ScrollEvent,
    getScreenDistance
} from "../InputHandler";
import { Api } from "../Api";
import { Vector3, Vector2 } from "three";
import { tap, map, filter, mergeMap, takeUntil, debounceTime } from "rxjs/operators";
import { Observable, Subscription } from "rxjs";
import { WVCamera } from "../Rendering/WVCamera";
import { screenPositionToRayTracePoint } from "../Picker/Picker";
import { Tool} from "../common";
import {getPerspectiveViewWorldSize, Vector3Const} from "../Helpers/common-utils";
import {Models} from "../Models";

export class Zoom implements Tool {
    static get Name(): string { return "zoom"; }

    private readonly _camera: WVCamera;
    private _pinchHandle: Subscription;
    private _scrollHandle: Subscription;
    private _zoom$: Observable<void>;
    private _pinch$: Observable<any>;
    private readonly _zoomTarget = new Vector3();
    private _rayTracePoint: Vector2;
    private readonly _scrollSpeed = 0.1;
    private readonly _pinchSpeed = 0.0035;
    private previousPinchDistance: number;
    private previousTargetTime: number;

    private zoomPosition = new Vector3();
    private zoomOffset = new Vector3();
    private cameraDirection = new Vector3();

    private right = new Vector3();
    private up = new Vector3();
    private forward = new Vector3();

    useWorldCenter: boolean = false;

    get name(): string {
        return Zoom.Name;
    }

    constructor(private _api: Api) {
        this._camera = _api.camera;

        const inputs = this._api.inputHandler;

        let scrollStarted: boolean = false;
        this._zoom$ = inputs.zoom$.pipe(
            mergeMap(async (event) => {
                if (!scrollStarted) {
                    this._scrollStart(event);
                    scrollStarted = true;
                }
                return event;
            }),
            tap(e => this.updateTargetIfNeeded(e)),
            map(e => this.applyZoom(this._camera, this._scrollSpeed * e.speed)),
            debounceTime(200),
            tap(() => scrollStarted = false)
        );

        this._pinch$ = inputs.pointerDown$.pipe(
            filter(event => event.touchCount >= 2),
            tap(event => this.onPinchStart(event)),
            mergeMap(() =>
                inputs.pointerMove$.pipe(
                    filter(event => event.touchCount >= 2),
                    map(event => this.onPinchMove(event)),
                    takeUntil(inputs.pointerUp$)
                )
            )
        );

        this.enabled = true;
    }

    private _scrollStart(event: ScrollEvent | PointerInput): void {
        if (this.useWorldCenter) {
            this._api.models.worldBoundingBox.value.getCenter(this._zoomTarget);
            return;
        }
        this.setZoomTarget(event.x, event.y);
    }

    set enabled(enabled: boolean) {
        if (this._scrollHandle) {
            this._scrollHandle.unsubscribe();
            this._pinchHandle.unsubscribe();
            this._scrollHandle = null;
        }
        if (!enabled) return;

        this._scrollHandle = this._zoom$.subscribe();
        this._pinchHandle = this._pinch$.subscribe();
    }

    get enabled(): boolean {
        return !!this._scrollHandle;
    }

    private setZoomTarget = (() => {
        const screenPoint = new Vector2();

        return (x: number, y: number): void => {
            const intersectionPoint = this._api.picker.pickForNavigation(new Vector2(x, y));

            screenPoint.set(x,y);
            this._rayTracePoint = screenPositionToRayTracePoint(screenPoint, this._api.container);

            if (intersectionPoint && intersectionPoint.distanceTo(this._camera.position) > this._camera.nearMin * 2) {
                this._zoomTarget.copy(intersectionPoint);
            } else {
                // Zoom in mouse direction
                this._zoomTarget.set(this._rayTracePoint.x, this._rayTracePoint.y, 1).unproject(this._camera);
                const dist = intersectionPoint ? this._camera.nearMin * 10 : Zoom.getDistanceToNearestModel(this._camera.position, this._api.models, this._camera.nearMin * 10, 1000);
                this._zoomTarget.sub(this._camera.position).normalize().multiplyScalar(dist).add(this._camera.position);
            }
            this.previousTargetTime = performance.now();
        };
    })();

    static getDistanceToNearestModel(position: Vector3, models: Models, min: number, max: number): number {
        let distance = max;
        for (const box of models.getBoundingBoxesIterable()) {
            const d = box.distanceToPoint(position);
            if (distance > d)
                distance = d;
        }
        return Math.max(distance, min);
    }

    private perspectiveZoom(camera: WVCamera, deltaZoom: number): void {
        const position = camera.position;
        this._camera.getWorldDirection(this.cameraDirection);
        this.zoomPosition.copy(this.zoomOffset).multiplyScalar(-deltaZoom).add(position);

        camera.position.copy(this.zoomPosition);
        this._api.camera.callListeners();
    }

    private orthographicZoom(camera: WVCamera, deltaZoom: number): void {
        camera.getWorldDirection(this.forward);
        this.right.copy(Vector3Const.right);
        this.up.copy(Vector3Const.forward);

        this.right.applyQuaternion(this._camera.quaternion);
        this.up.applyQuaternion(this._camera.quaternion);

        const top = camera.aspect > 1 ? camera.orthoSize / camera.aspect : camera.orthoSize;
        const right = camera.aspect > 1 ? camera.orthoSize : camera.orthoSize * camera.aspect;

        const pickDY = top * this._rayTracePoint.y;
        const pickDX = right * this._rayTracePoint.x;

        const remainingTop = top - pickDY; // distance to original camera top plane from new zoom centre
        const remainingRight = right - pickDX;

        const remainingTopScaled = remainingTop * (1 + deltaZoom); // distance to top plane after zoom scaling applied
        const remainingRightScaled = remainingRight * (1 + deltaZoom);

        const shiftY = remainingTopScaled + pickDY - (1 + deltaZoom) * top; // distances to new camera centre
        const shiftX = remainingRightScaled + pickDX - (1 + deltaZoom) * right;

        this.up.multiplyScalar(shiftY);
        this.right.multiplyScalar(shiftX);

        camera.position.add(this.up);
        camera.position.add(this.right);

        camera.orthoSize = camera.orthoSize * (1 + deltaZoom);

        this.adjustOrthoClipping(camera);
        this._api.camera.callListeners();
    }

    private adjustOrthoClipping(camera: WVCamera): void {
        // Camera distance does not influence object size on screen, but we still change distance to adjust near clipping
        let dist = this._zoomTarget.distanceTo(camera.position);
        dist -= camera.orthoSize / 2 / getPerspectiveViewWorldSize(camera.fov, 1);

        // do not move near camera plane closer to model, as this is "not what customer expects", see https://jira.trimble.tools/browse/TC3DV-1275
        if (dist < 0) {
            camera.position.add(this.forward.multiplyScalar(dist));
            camera.orthoLodPosition.copy(camera.position);
        }
        else {
            camera.orthoLodPosition.copy(camera.position).add(this.forward.multiplyScalar(dist));
        }
    }

    private applyZoom(camera: WVCamera, deltaZoom: number): void {
        this.zoomOffset.copy(this._zoomTarget).sub(camera.position);

        if (camera.isPerspectiveCamera)
            this.perspectiveZoom(camera, deltaZoom);
        else if (camera.isOrthographicCamera)
            this.orthographicZoom(camera, deltaZoom);
    }

    private getTouchDistance(event: PointerInput): number {
        const oe = event.originalEvent as TouchEvent;
        return getScreenDistance(oe.touches[0], oe.touches[1]);
    }

    private onPinchStart(event: PointerInput): void {
        this.setZoomTarget(event.x, event.y);
        this.previousPinchDistance = this.getTouchDistance(event);
    }

    private updateTargetIfNeeded(event: ScrollEvent | PointerInput): void {
        if (performance.now() - this.previousTargetTime > 200)
            this.setZoomTarget(event.x, event.y);
    }

    private onPinchMove(event: PointerInput): PointerInput {
        this.updateTargetIfNeeded(event);
        const touchDistance = this.getTouchDistance(event);
        const delta = this.previousPinchDistance - touchDistance;

        this.applyZoom(this._camera, delta * this._pinchSpeed);
        this.previousPinchDistance = touchDistance;
        return event;
    }
}
