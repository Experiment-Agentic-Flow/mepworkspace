import { InputHandler, controlsReleased, isInteractive, allowPointerInput, addIntersectionForNavigation } from "../InputHandler";
import { Vector3 } from "three";
import { filter, tap, switchMap, takeUntil, mergeMap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool";
import { Vector3Const } from "../Helpers/Utils";
export class Pan extends SinglePointerTool {
    constructor(_inputs, _camera, _container) {
        super();
        this._inputs = _inputs;
        this._camera = _camera;
        this._container = _container;
        this.moveCallback = (() => {
            const up = new Vector3();
            const right = new Vector3();
            return (event) => {
                const delta = InputHandler.getInputDistanceVector(event, this.previousEvent);
                up.copy(Vector3Const.forward);
                right.copy(Vector3Const.left);
                up.applyQuaternion(this._camera.quaternion);
                right.applyQuaternion(this._camera.quaternion);
                right.multiplyScalar(-delta.x * this._speed);
                up.multiplyScalar(delta.y * this._speed);
                this._camera.position.add(right).add(up);
                this._camera.next(this._camera.value);
                this.previousEvent = event;
                return event;
            };
        })();
        this.mouseButton = 1 /* middle */;
        this.touchCount = 2;
        this._dragBehavior = _inputs.pointerDown$.pipe(filter(e => allowPointerInput(e, this.mouseButton, this.touchCount)), mergeMap(addIntersectionForNavigation(_inputs.picker)), filter(event => !isInteractive(event)), tap(e => this._downCallback(e)), switchMap(() => _inputs.pointerMove$.pipe(takeUntil(controlsReleased(_inputs, this.mouseButton, this.touchCount)))), tap(this.moveCallback));
        this.enabled = true;
    }
    get name() {
        return "pan";
    }
    set speed(point) {
        let distance;
        if (point)
            distance = this._camera.position.distanceTo(point);
        else {
            // If no point was picked assume camera is far away from any model
            const nearestModel = this._inputs.picker.getNearestModel();
            distance = nearestModel.box ? nearestModel.distance : 100;
        }
        const viewWorldSize = this._camera.getViewWorldSize(distance) * 2;
        this._speed = viewWorldSize / this._container.clientHeight;
    }
    _downCallback(event) {
        this.speed = event.intersection ? event.intersection.point : null;
        this.previousEvent = event;
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled)
            return;
        this._dragHandle = this._dragBehavior.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
}
//# sourceMappingURL=Pan.js.map