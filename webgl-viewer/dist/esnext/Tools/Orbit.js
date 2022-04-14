import { DirectionToSpherical } from "../Helpers/utils";
import { Vector3, Vector2 } from "three";
import { SinglePointerTool } from "./SinglePointerTool";
import { Vector3Const } from "../Helpers/common-utils";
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
                right.copy(Vector3Const.right);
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
        this.dragObservable = inputs.createDragObservable(this.observableOptions, e => this.downCallback(e), e => this.moveCallback(e), e => this.upCallback(e));
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled)
            return;
        this._dragHandle = this.dragObservable.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
    downCallback(event) {
        this._startPoint = new Vector2(event.screenX, event.screenY);
        this._rotationPoint = undefined;
        return event;
    }
    moveCallback(event) {
        if (this.calculatingRotationPoint)
            return;
        if (!this._rotationPoint) {
            this.calculatingRotationPoint = true;
            this.calculateRotationPoint(event);
            this.calculatingRotationPoint = false;
        }
        const delta = new Vector2(event.screenX, event.screenY).sub(this._startPoint);
        const sphericalDirection = DirectionToSpherical(this._originalDirection, this._originalUp);
        this.translateCamera(delta, sphericalDirection);
        this._camera.callListeners();
        return event;
    }
    calculateRotationPoint(event) {
        this.updateOriginalCamera();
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
    static get Name() { return "orbit"; }
    get name() {
        return Orbit.Name;
    }
    calculateRotationPoint(event) {
        let point;
        if (!this.useWorldCenter)
            point = this.inputs.picker.pickForNavigation(new Vector2(event.x, event.y));
        this._rotationPoint = point ? point : this._worldBoundingBox.value.getCenter(new Vector3());
        super.calculateRotationPoint(event);
    }
    upCallback(event) {
        return event;
    }
}
//# sourceMappingURL=Orbit.js.map