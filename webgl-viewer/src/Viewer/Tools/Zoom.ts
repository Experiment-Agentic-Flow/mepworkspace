import {
    PointerInput,
    ScrollEvent,
    isInteractive,
    InputHandler,
    addIntersectionForNavigation
} from "../InputHandler";
import { Api } from "../Api";
import { Vector3, PerspectiveCamera, OrthographicCamera, Vector2 } from "three";
import { tap, flatMap, map, filter, mergeMap, takeUntil, debounceTime } from "rxjs/operators";
import { Observable, Subscription } from "rxjs";
import { CameraSubject } from "../CameraSubject";
import * as interfaces from "../../interfaces";
import { screenPositionToRayTracePoint } from "../Picker/Picker";
import { Vector3Const } from "../Helpers/Utils";

export class Zoom implements interfaces.Tool {
    private _cameraExpectedPosition: Vector3;
    private _camera: CameraSubject;
    private _pinchHandle: Subscription;
    private _scrollHandle: Subscription;
    private _zoom$: Observable<void>;
    private _pinch$: Observable<any>;
    private _zoomTarget: Vector3;
    private _isGeometryPick: boolean;
    private _rayTracePoint: Vector2;
    private readonly _scrollSpeed = 0.1;
    private readonly _pinchSpeed = 0.001;
    private previousEvent: PointerInput;

    private zoomPosition = new Vector3();
    private zoomOffset = new Vector3();
    private cameraDirection = new Vector3();

    private right = new Vector3();
    private up = new Vector3();
    private forward = new Vector3();

    useWorldCenter: boolean = false;

    get name(): interfaces.ToolName {
        return "zoom";
    }

    constructor(private _api: Api) {
        this._camera = _api.camera;

        this._zoomTarget = new Vector3();
        this._cameraExpectedPosition = new Vector3();

        const inputs = this._api.inputHandler;
        let scrollStarted: boolean = false;

        this._zoom$ = inputs.zoom$.pipe(
            flatMap(async (event) => {
                if (!scrollStarted) {
                    await this._scrollStart(event);
                    scrollStarted = true;
                }
                return event;
            }),
            map(e => this.applyZoom(this._camera, this._scrollSpeed * e.speed)),
            debounceTime(200),
            tap(() => scrollStarted = false)
        );

        this._pinch$ = inputs.pointerDown$.pipe(
            filter(event => event.touchCount === 2),
            mergeMap(addIntersectionForNavigation(inputs.picker)),
            filter(event => !isInteractive(event)),
            tap(event => this.onPinchStart(event)),
            mergeMap(() =>
                inputs.pointerMove$.pipe(
                    filter(event => event.touchCount === 2),
                    map(event => this.onPinchMove(event)),
                    takeUntil(inputs.pointerUp$)
                )
            )
        );

        this.enabled = true;
    }

    private async _scrollStart(event: ScrollEvent): Promise<void> {
        if (this.useWorldCenter) {
            this._api.models.worldBoundingBox.value.getCenter(this._zoomTarget);
            return;
        }

        event.intersection = await this._api.picker.pickForNavigation(new Vector2(event.x, event.y), false);
        this.setZoomTarget(event);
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

    private setZoomTarget(event: PointerInput | ScrollEvent): void {
        const intersection = event.intersection;
        this._rayTracePoint = screenPositionToRayTracePoint(event, this._api.container);

        const isBoundingBoxPick = !!intersection && !!intersection.point && !intersection.object;
        this._isGeometryPick = !!intersection && !!intersection.point && !!intersection.object;

        // Ignore the bounding box if it is too close to camera, It might be too off the geometry
        if (this._isGeometryPick || (isBoundingBoxPick && intersection.point.distanceTo(this._camera.position) > 2)) {
            this._zoomTarget.copy(intersection.point);
        }
        else {
            // Zoom in mouse direction
            this._zoomTarget.set(this._rayTracePoint.x, this._rayTracePoint.y, 1).unproject(this._camera.value);
        }
    }

    private perspectiveZoom(camera: CameraSubject, deltaZoom: number): void {
        const position = camera.position;

        this.zoomOffset.copy(this._zoomTarget).sub(position);
        this._camera.getWorldDirection(this.cameraDirection);

        // If camera is too close to target, ignore the distance
        if (this.zoomOffset.length() > 0.07 && this.cameraDirection.dot(this.zoomOffset) > 0)
            this.zoomPosition.copy(this.zoomOffset).multiplyScalar(-deltaZoom).add(position);
        else
            this.zoomPosition.copy(this.cameraDirection).multiplyScalar(-0.5 * deltaZoom).add(position);

        camera.position.copy(this.zoomPosition);
        this._api.camera.next(this._camera.value);
    }

    private orthographicZoom(camera: CameraSubject, deltaZoom: number): void {
        camera.getWorldDirection(this.forward);
        this.right.copy(Vector3Const.left);
        this.up.copy(Vector3Const.forward);

        this.right.applyQuaternion(this._camera.quaternion);
        this.up.applyQuaternion(this._camera.quaternion);

        const top = camera.orthoSize;
        const right = camera.orthoSize * camera.aspect;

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

        // make sure there is no near clipping if no geometry was picked
        let dist = this._isGeometryPick ? camera.position.distanceTo(this._zoomTarget) : 0;
        dist -= camera.orthoSize / CameraSubject.getPerspectiveViewWorldSize(45, 1);
        camera.position.add(this.forward.multiplyScalar(dist));

        this._api.camera.next(this._camera.value);
    }

    private applyZoom(camera: CameraSubject, deltaZoom: number): void {
        if (camera.value instanceof PerspectiveCamera)
            this.perspectiveZoom(camera, deltaZoom);
        else if (camera.value instanceof OrthographicCamera)
            this.orthographicZoom(camera, deltaZoom);
    }

    private onPinchStart(event: PointerInput): void {
        this.setZoomTarget(event);
        this.previousEvent = event;
    }

    private onPinchMove(event: PointerInput): PointerInput {
        const delta = -InputHandler.getInputDistanceVector(event, this.previousEvent).z;
        this.applyZoom(this._camera, delta * this._pinchSpeed);
        this.previousEvent = event;
        return event;
    }
}
