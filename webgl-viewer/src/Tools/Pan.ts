import { PointerInput } from "../InputHandler";
import {Vector2, Vector3} from "three";

import { Observable, Subscription } from "rxjs";
import { MouseButton } from "../common";
import { SinglePointerTool } from "./SinglePointerTool";
import {Zoom} from "./Zoom";
import {Vector3Const} from "../Helpers/common-utils";
import {Api} from "../Api";

export class Pan extends SinglePointerTool {
    static get Name(): string { return "pan"; }

    private _dragObservable: Observable<PointerInput>;
    private _speed: number;
    private _dragHandle: Subscription;
    private previousEvent: PointerInput;

    get name(): string {
        return Pan.Name;
    }

    constructor(private _api: Api) {
        super();
        this.mouseButton = MouseButton.middle;
        this.touchCount = 2;

        this._dragObservable = _api.inputHandler.createDragObservable(this.observableOptions,
            e => this._downCallback(e),
            e => this.moveCallback(e),
            () => {});

        this.enabled = true;
    }

    private set speed(point: Vector3) {
        let distance: number;
        if (point)
            distance = this._api.camera.position.distanceTo(point);
        else {
            // If no point was picked assume camera is far away from any model
            distance = Zoom.getDistanceToNearestModel(this._api.camera.position, this._api.models, 10, 1000)
        }
        const viewWorldSize = this._api.camera.getViewWorldSize(distance) * 2;
        this._speed = viewWorldSize / Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
    }

    private _downCallback(event: PointerInput): PointerInput {
        const point = this._api.picker.pickForNavigation(new Vector2(event.x, event.y));
        this.speed = point ? point : null;
        this.previousEvent = event;
        return event;
    }

    private moveCallback = (() => {
        const up = new Vector3();
        const right = new Vector3();

        return (event: PointerInput) => {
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

    set enabled(enabled: boolean) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled) return;

        this._dragHandle = this._dragObservable.subscribe();
    }

    get enabled(): boolean {
        return !!this._dragHandle;
    }
}
