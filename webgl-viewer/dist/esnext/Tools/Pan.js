import { Vector2, Vector3 } from "three";
import { SinglePointerTool } from "./SinglePointerTool";
import { Zoom } from "./Zoom";
import { Vector3Const } from "../Helpers/common-utils";
export class Pan extends SinglePointerTool {
    constructor(_api) {
        super();
        this._api = _api;
        this.moveCallback = (() => {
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
        this.mouseButton = 1 /* middle */;
        this.touchCount = 2;
        this._dragObservable = _api.inputHandler.createDragObservable(this.observableOptions, e => this._downCallback(e), e => this.moveCallback(e), () => { });
        this.enabled = true;
    }
    static get Name() { return "pan"; }
    get name() {
        return Pan.Name;
    }
    set speed(point) {
        let distance;
        if (point)
            distance = this._api.camera.position.distanceTo(point);
        else {
            // If no point was picked assume camera is far away from any model
            distance = Zoom.getDistanceToNearestModel(this._api.camera.position, this._api.models, 10, 1000);
        }
        const viewWorldSize = this._api.camera.getViewWorldSize(distance) * 2;
        this._speed = viewWorldSize / Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
    }
    _downCallback(event) {
        const point = this._api.picker.pickForNavigation(new Vector2(event.x, event.y));
        this.speed = point ? point : null;
        this.previousEvent = event;
        return event;
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled)
            return;
        this._dragHandle = this._dragObservable.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
}
//# sourceMappingURL=Pan.js.map