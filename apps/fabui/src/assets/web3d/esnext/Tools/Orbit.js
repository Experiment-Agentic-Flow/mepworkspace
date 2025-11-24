import { DirectionToSpherical } from "../Helpers/utils.js";
import { Vector3, Vector2 } from "three";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Vector3Const } from "../Helpers/common-utils.js";
export class AbstractOrbit extends SinglePointerTool {
    inputs;
    EPS = 0.02;
    rotationSpeed = new Vector2(0.003, 0.007);
    _camera;
    _dragHandle;
    dragObservable;
    _offset = new Vector3();
    _originalPosition;
    _originalDirection;
    _originalUp;
    _rotationPoint;
    calculatingRotationPoint;
    _startEvent;
    constructor(inputs, camera) {
        super();
        this.inputs = inputs;
        this.mouseButton = 0 /* MouseButton.left */;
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
        this._startEvent = event;
        this._rotationPoint = undefined;
        return event;
    }
    async moveCallback(event) {
        if (this.calculatingRotationPoint)
            return;
        if (!this._rotationPoint) {
            this.calculatingRotationPoint = true;
            await this.calculateRotationPoint(event);
            this.calculatingRotationPoint = false;
        }
        const delta = new Vector2(event.screenX - this._startEvent.screenX, event.screenY - this._startEvent.screenY);
        const sphericalDirection = DirectionToSpherical(this._originalDirection, this._originalUp);
        this.translateCamera(delta, sphericalDirection);
        this._camera.callListeners();
    }
    upCallback(event) {
        this._rotationPoint = undefined;
        return event;
    }
    async calculateRotationPoint(event) {
        this.updateOriginalCamera();
    }
    translateCamera(delta, sphericalDirection) {
        sphericalDirection.x = Math.max(this.EPS, Math.min(sphericalDirection.x + delta.y * this.rotationSpeed.y, Math.PI - this.EPS));
        sphericalDirection.y -= delta.x * this.rotationSpeed.x;
        this._camera.rotateSpherical(this._rotationPoint, this._offset, sphericalDirection);
    }
    updateOriginalCamera = (() => {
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
}
export class Orbit extends AbstractOrbit {
    _api;
    static get Name() { return "orbit"; }
    useWorldCenter = false;
    get name() {
        return Orbit.Name;
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._renderPass.scene.remove(this._pivotPoint);
        }
        if (!enabled)
            return;
        this._dragHandle = this.dragObservable.subscribe();
        this._pivotPoint.visible = false;
        this._renderPass.scene.add(this._pivotPoint);
    }
    get enabled() {
        return super.enabled;
    }
    constructor(_api) {
        super(_api.inputHandler, _api.camera);
        this._api = _api;
        if (!this._pivotPoint)
            this.createPivotPoint(this._api.renderingManager.isWebgpu());
        if (!this._renderPass)
            this.createRenderPass(this._api.camera, this._api.renderingManager.composer);
        this.enabled = true;
    }
    async calculateRotationPoint(event) {
        const screenPoint = new Vector2(this._startEvent.x, this._startEvent.y);
        let point;
        if (!this.useWorldCenter)
            point = await this.inputs.picker.pickForNavigation(screenPoint);
        if (!point)
            point = this.inputs.picker.pickNearestModelCenter(screenPoint);
        this._rotationPoint = point ? point : new Vector3(0, 0, 0);
        if (point)
            this.updatePivotPoint(point);
        await super.calculateRotationPoint(event);
    }
    upCallback(event) {
        super.upCallback(event);
        this._pivotPoint.visible = false;
        this._api.renderingManager.redraw();
        return event;
    }
}
//# sourceMappingURL=Orbit.js.map