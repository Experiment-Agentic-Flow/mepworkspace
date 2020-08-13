import { DirectionToSpherical, Vector3Const } from "../Helpers/Utils";
import { controlsReleased, isInteractive, allowPointerInput } from "../InputHandler";
import { Vector3, Vector2 } from "three";
import { filter, tap, switchMap, takeUntil, mergeMap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool";
export class AbstractOrbit extends SinglePointerTool {
    constructor(inputs, camera) {
        super();
        this.inputs = inputs;
        this.EPS = 0.02;
        this._offset = new Vector3();
        this.updateOriginalCamera = (() => {
            this._originalUp = new Vector3();
            const right = new Vector3();
            return () => {
                this._originalDirection = this._camera.getWorldDirection(new Vector3());
                this._originalPosition = this._camera.position.clone();
                this._originalUp.copy(Vector3Const.forward);
                right.copy(Vector3Const.left);
                this._originalUp.applyQuaternion(this._camera.quaternion);
                right.applyQuaternion(this._camera.quaternion);
                const offset = new Vector3()
                    .copy(this._rotationPoint)
                    .sub(this._originalPosition);
                const direction = this._originalDirection;
                this._offset.set(offset.dot(right), offset.dot(direction), offset.dot(this._originalUp));
            };
        })();
        this.mouseButton = 0 /* left */;
        this.touchCount = 1;
        this._camera = camera;
        this.dragBehavior = inputs.pointerDown$.pipe(filter(e => allowPointerInput(e, this.mouseButton, this.touchCount)), mergeMap(e => this.pick(e)), filter(event => !isInteractive(event)), tap(event => this.downCallback(event)), switchMap(() => inputs.pointerMove$.pipe(takeUntil(controlsReleased(inputs, this.mouseButton, this.touchCount).pipe(tap(e => this.upCallback(e)))))), tap(event => this.moveCallback(event)));
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled)
            return;
        this._dragHandle = this.dragBehavior.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
    async pick(event) {
        event.intersection = await this.inputs.picker.pickForNavigation(new Vector2(event.x, event.y));
        return event;
    }
    downCallback(event) {
        this._startPoint = new Vector2(event.x, event.y);
        this.updateOriginalCamera();
        return event;
    }
    moveCallback(event) {
        const delta = new Vector2(event.x, event.y).sub(this._startPoint);
        const sphericalDirection = DirectionToSpherical(this._originalDirection, this._originalUp);
        this.translateCamera(delta, sphericalDirection);
        this._camera.next(this._camera.value);
        return event;
    }
    translateCamera(delta, sphericalDirection) {
        sphericalDirection.x = Math.max(this.EPS, Math.min(sphericalDirection.x + delta.y * 0.007, Math.PI - this.EPS));
        sphericalDirection.y -= delta.x * 0.003;
        this._camera.rotateSpherical(this._rotationPoint, this._offset, sphericalDirection);
    }
}
export class Orbit extends AbstractOrbit {
    constructor(inputs, camera, _worldBoundingBox) {
        super(inputs, camera);
        this._worldBoundingBox = _worldBoundingBox;
        this.useWorldCenter = false;
        this.enabled = true;
    }
    get name() {
        return "orbit";
    }
    async pick(event) {
        if (!this.useWorldCenter)
            await super.pick(event);
        return event;
    }
    downCallback(event) {
        if (!this.useWorldCenter && event.intersection && event.intersection.point) {
            this._rotationPoint = event.intersection.point;
        }
        else {
            this._rotationPoint = this._worldBoundingBox.value.getCenter(new Vector3());
        }
        super.downCallback(event);
        return event;
    }
    upCallback(event) {
        return event;
    }
}
//# sourceMappingURL=Orbit.js.map