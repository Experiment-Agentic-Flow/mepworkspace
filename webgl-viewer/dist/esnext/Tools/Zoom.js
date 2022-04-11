import { getScreenDistance } from "../InputHandler";
import { Vector3, Vector2 } from "three";
import { tap, map, filter, mergeMap, takeUntil, debounceTime } from "rxjs/operators";
import { screenPositionToRayTracePoint } from "../Picker/Picker";
import { getPerspectiveViewWorldSize, Vector3Const } from "../Helpers/common-utils";
export class Zoom {
    constructor(_api) {
        this._api = _api;
        this._zoomTarget = new Vector3();
        this._scrollSpeed = 0.1;
        this._pinchSpeed = 0.0035;
        this.zoomPosition = new Vector3();
        this.zoomOffset = new Vector3();
        this.cameraDirection = new Vector3();
        this.right = new Vector3();
        this.up = new Vector3();
        this.forward = new Vector3();
        this.useWorldCenter = false;
        this.setZoomTarget = (() => {
            const screenPoint = new Vector2();
            return (x, y) => {
                const intersectionPoint = this._api.picker.pickForNavigation(new Vector2(x, y));
                screenPoint.set(x, y);
                this._rayTracePoint = screenPositionToRayTracePoint(screenPoint, this._api.container);
                if (intersectionPoint && intersectionPoint.distanceTo(this._camera.position) > this._camera.nearMin * 2) {
                    this._zoomTarget.copy(intersectionPoint);
                }
                else {
                    // Zoom in mouse direction
                    this._zoomTarget.set(this._rayTracePoint.x, this._rayTracePoint.y, 1).unproject(this._camera);
                    const dist = intersectionPoint ? this._camera.nearMin * 10 : Zoom.getDistanceToNearestModel(this._camera.position, this._api.models, this._camera.nearMin * 10, 1000);
                    this._zoomTarget.sub(this._camera.position).normalize().multiplyScalar(dist).add(this._camera.position);
                }
                this.previousTargetTime = performance.now();
            };
        })();
        this._camera = _api.camera;
        const inputs = this._api.inputHandler;
        let scrollStarted = false;
        this._zoom$ = inputs.zoom$.pipe(mergeMap(async (event) => {
            if (!scrollStarted) {
                this._scrollStart(event);
                scrollStarted = true;
            }
            return event;
        }), tap(e => this.updateTargetIfNeeded(e)), map(e => this.applyZoom(this._camera, this._scrollSpeed * e.speed)), debounceTime(200), tap(() => scrollStarted = false));
        this._pinch$ = inputs.pointerDown$.pipe(filter(event => event.touchCount >= 2), tap(event => this.onPinchStart(event)), mergeMap(() => inputs.pointerMove$.pipe(filter(event => event.touchCount >= 2), map(event => this.onPinchMove(event)), takeUntil(inputs.pointerUp$))));
        this.enabled = true;
    }
    static get Name() { return "zoom"; }
    get name() {
        return Zoom.Name;
    }
    _scrollStart(event) {
        if (this.useWorldCenter) {
            this._api.models.worldBoundingBox.value.getCenter(this._zoomTarget);
            return;
        }
        this.setZoomTarget(event.x, event.y);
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
        camera.orthoSize = camera.orthoSize * (1 + deltaZoom);
        this.adjustOrthoClipping(camera);
        this._api.camera.callListeners();
    }
    adjustOrthoClipping(camera) {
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
    applyZoom(camera, deltaZoom) {
        this.zoomOffset.copy(this._zoomTarget).sub(camera.position);
        if (camera.isPerspectiveCamera)
            this.perspectiveZoom(camera, deltaZoom);
        else if (camera.isOrthographicCamera)
            this.orthographicZoom(camera, deltaZoom);
    }
    getTouchDistance(event) {
        const oe = event.originalEvent;
        return getScreenDistance(oe.touches[0], oe.touches[1]);
    }
    onPinchStart(event) {
        this.setZoomTarget(event.x, event.y);
        this.previousPinchDistance = this.getTouchDistance(event);
    }
    updateTargetIfNeeded(event) {
        if (performance.now() - this.previousTargetTime > 200)
            this.setZoomTarget(event.x, event.y);
    }
    onPinchMove(event) {
        this.updateTargetIfNeeded(event);
        const touchDistance = this.getTouchDistance(event);
        const delta = this.previousPinchDistance - touchDistance;
        this.applyZoom(this._camera, delta * this._pinchSpeed);
        this.previousPinchDistance = touchDistance;
        return event;
    }
}
//# sourceMappingURL=Zoom.js.map