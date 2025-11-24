import { Vector2, Vector3 } from "three";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Zoom } from "./Zoom.js";
import { Vector3Const } from "../Helpers/common-utils.js";
export class Pan extends SinglePointerTool {
    _api;
    static get Name() { return "pan"; }
    _dragObservable;
    _speed;
    _dragHandle;
    previousEvent;
    get name() {
        return Pan.Name;
    }
    constructor(_api) {
        super();
        this._api = _api;
        this.mouseButton = 1 /* MouseButton.middle */;
        this.touchCount = 2;
        this._dragObservable = _api.inputHandler.createDragObservable(this.observableOptions, e => this._downCallback(e), e => this.moveCallback(e), e => this.upCallback(e));
        if (!this._pivotPoint)
            this.createPivotPoint(this._api.renderingManager.isWebgpu());
        if (!this._renderPass)
            this.createRenderPass(this._api.camera, this._api.renderingManager.composer);
        this.enabled = true;
    }
    set speed(point) {
        let distance;
        if (point)
            distance = this._api.camera.position.distanceTo(point);
        else {
            // If no point was picked assume camera is far away from any model
            // TODO: use Picker.pickNearestModelCenter instead?
            distance = Zoom.getDistanceToNearestModel(this._api.camera.position, this._api.models, 10, 1000);
        }
        const viewWorldSize = this._api.camera.getViewWorldSize(distance) * 2;
        this._speed = viewWorldSize / Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
    }
    async _downCallback(event) {
        const point = await this._api.picker.pickForNavigation(new Vector2(event.x, event.y));
        if (point)
            this.updatePivotPoint(point);
        this.speed = point ? point : null;
        this.previousEvent = event;
        return event;
    }
    moveCallback = (() => {
        const up = new Vector3();
        const right = new Vector3();
        return (event) => {
            const deltaX = event.screenX - this.previousEvent.screenX;
            const deltaY = event.screenY - this.previousEvent.screenY;
            up.copy(Vector3Const.forward);
            right.copy(Vector3Const.right);
            up.applyQuaternion(this._api.camera.quaternion);
            right.applyQuaternion(this._api.camera.quaternion);
            right.multiplyScalar(-deltaX * this._speed);
            up.multiplyScalar(deltaY * this._speed);
            this._api.camera.position.add(right).add(up);
            this._api.camera.callListeners();
            this.previousEvent = event;
            return event;
        };
    })();
    upCallback(event) {
        this._pivotPoint.visible = false;
        this._api.renderingManager.redraw();
        return event;
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._renderPass.scene.remove(this._pivotPoint);
        }
        if (!enabled)
            return;
        this._dragHandle = this._dragObservable.subscribe();
        this._pivotPoint.visible = false;
        this._renderPass.scene.add(this._pivotPoint);
    }
    get enabled() {
        return !!this._dragHandle;
    }
}
//# sourceMappingURL=Pan.js.map