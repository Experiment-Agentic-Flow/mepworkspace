import { Vector3, Vector2 } from "three";
import { tap, map, mergeMap, debounceTime } from "rxjs/operators";
import { screenPositionToRayTracePoint } from "../Picker/Picker.js";
import { getPerspectiveViewWorldSize, Vector3Const } from "../Helpers/common-utils.js";
import { Tool } from "./Tool.js";
export class Zoom extends Tool {
    _api;
    static get Name() { return "zoom"; }
    _camera;
    _pinchHandle;
    _scrollHandle;
    _zoom$;
    _pinch$;
    _zoomTarget = new Vector3();
    _rayTracePoint;
    _pinchSpeed = 0.0035;
    previousPinchDistance;
    previousTargetTime;
    zoomPosition = new Vector3();
    zoomOffset = new Vector3();
    cameraDirection = new Vector3();
    right = new Vector3();
    up = new Vector3();
    forward = new Vector3();
    scrollSpeed = 0.1;
    useWorldCenter = false;
    get name() {
        return Zoom.Name;
    }
    constructor(_api) {
        super();
        this._api = _api;
        this._camera = _api.camera;
        const inputs = this._api.inputHandler;
        let scrollStarted = false;
        this._zoom$ = inputs.zoom$.pipe(mergeMap(async (event) => {
            if (!scrollStarted) {
                await this._scrollStart(event);
                scrollStarted = true;
            }
            return event;
        }), tap(e => this.updateTargetIfNeeded(e)), map(e => this.applyZoom(this._camera, this.scrollSpeed * e.speed)), debounceTime(200), tap(() => scrollStarted = false));
        this._pinch$ = inputs.createPinchObservable((e, d) => this.onPinchStart(e, d), (e, d) => this.onPinchMove(e, d));
        this.enabled = true;
    }
    async _scrollStart(event) {
        if (this.useWorldCenter) {
            this._api.models.worldBoundingBox.value.getCenter(this._zoomTarget);
            return;
        }
        await this.setZoomTarget(event.x, event.y);
    }
    set enabled(enabled) {
        if (this._scrollHandle) {
            this._scrollHandle.unsubscribe();
            this._pinchHandle.unsubscribe();
            this._scrollHandle = null;
        }
        if (!enabled)
            return;
        this._scrollHandle = this._zoom$.subscribe();
        this._pinchHandle = this._pinch$.subscribe();
    }
    get enabled() {
        return !!this._scrollHandle;
    }
    setZoomTarget = (() => {
        const screenPoint = new Vector2();
        return async (x, y) => {
            const intersectionPoint = await this._api.picker.pickForNavigation(new Vector2(x, y));
            screenPoint.set(x, y);
            this._rayTracePoint = screenPositionToRayTracePoint(screenPoint, this._api.container);
            if (intersectionPoint && intersectionPoint.distanceTo(this._camera.position) > this._camera.nearMin * 2) {
                this._zoomTarget.copy(intersectionPoint);
            }
            else {
                // Zoom in mouse direction
                this._zoomTarget.set(this._rayTracePoint.x, this._rayTracePoint.y, 1).unproject(this._camera);
                // TODO: use Picker.pickNearestModelCenter instead?
                const dist = intersectionPoint ? this._camera.nearMin * 10 : Zoom.getDistanceToNearestModel(this._camera.position, this._api.models, this._camera.nearMin * 10, 1000);
                this._zoomTarget.sub(this._camera.position).normalize().multiplyScalar(dist).add(this._camera.position);
            }
            this.previousTargetTime = performance.now();
        };
    })();
    static getDistanceToNearestModel(position, models, min, max) {
        let distance = max;
        for (const box of models.getBoundingBoxesIterable()) {
            const d = box.distanceToPoint(position);
            if (distance > d)
                distance = d;
        }
        return Math.max(distance, min);
    }
    perspectiveZoom(camera, deltaZoom) {
        const position = camera.position;
        this._camera.getWorldDirection(this.cameraDirection);
        this.zoomPosition.copy(this.zoomOffset).multiplyScalar(-deltaZoom).add(position);
        camera.position.copy(this.zoomPosition);
        this._api.camera.callListeners();
    }
    orthographicZoom(camera, deltaZoom) {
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
        // Smaller values produce depth buffer precision artifacts in SSAO and edges
        camera.orthoSize = Math.max(camera.orthoSize * (1 + deltaZoom), 0.1);
        this.adjustOrthoClipping(camera);
        this._api.camera.callListeners();
    }
    adjustOrthoClipping(camera) {
        // Camera distance does not influence object size on screen, but we still change distance to adjust near clipping
        let dist = this._zoomTarget.distanceTo(camera.position);
        dist -= camera.orthoSize / 2 / getPerspectiveViewWorldSize(camera.fov, 1);
        // do not move near camera plane closer to model, as this is "not what customer expects", see https://jira.trimble.tools/browse/TC3DV-1275
        if (dist < 0)
            camera.position.add(this.forward.multiplyScalar(dist));
    }
    applyZoom(camera, deltaZoom) {
        this.zoomOffset.copy(this._zoomTarget).sub(camera.position);
        if (camera.isPerspectiveCamera)
            this.perspectiveZoom(camera, deltaZoom);
        else if (camera.isOrthographicCamera)
            this.orthographicZoom(camera, deltaZoom);
    }
    onPinchStart(event, touchDistance) {
        this.setZoomTarget(event.x, event.y);
        this.previousPinchDistance = touchDistance;
    }
    updateTargetIfNeeded(event) {
        if (performance.now() - this.previousTargetTime > 200)
            this.setZoomTarget(event.x, event.y);
    }
    onPinchMove(event, touchDistance) {
        this.updateTargetIfNeeded(event);
        const delta = this.previousPinchDistance - touchDistance;
        this.applyZoom(this._camera, delta * this._pinchSpeed);
        this.previousPinchDistance = touchDistance;
        return event;
    }
}
//# sourceMappingURL=Zoom.js.map