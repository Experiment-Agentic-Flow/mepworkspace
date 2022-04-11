import { Vector3 } from "three";
import { AbstractOrbit } from "./Orbit";
import { tap, pairwise } from "rxjs/operators";
import { merge, animationFrameScheduler } from "rxjs";
import { msElapsed } from "../Animation";
import { Vector3Const } from "../Helpers/common-utils";
export class Fly extends AbstractOrbit {
    constructor(inputs, camera) {
        super(inputs, camera);
        this._dir = new Vector3();
        this._fly = new Vector3();
        this._speedIncrease = 0.00001;
        this._minSpeed = 0.002;
        this._maxSpeed = 0.02;
        this._speed = this._minSpeed;
        this.mouseButton = 2 /* right */;
        this.touchCount = 3;
        this._keyObservable = merge(inputs.keyDown$, inputs.keyUp$).pipe(tap(e => this.processKey(e)));
        this._moveObservable = msElapsed(animationFrameScheduler).pipe(pairwise(), tap(t => this.move(t[1] - t[0])));
        this.enabled = true;
    }
    static get Name() { return "fly"; }
    ;
    get name() {
        return Fly.Name;
    }
    move(delta) {
        if (this._dir.lengthSq() === 0)
            return;
        this._speed = Math.min(this._speed + delta * this._speedIncrease, this._maxSpeed);
        this._fly.copy(this._dir).multiplyScalar(delta * this._speed);
        this._fly.applyQuaternion(this._camera.quaternion);
        this._camera.position.add(this._fly);
        this._camera.callListeners();
    }
    processKey(event) {
        const sign = event.type === "keydown" ? 1 : -1;
        switch (event.code) {
            case "KeyW":
                this._dir.z += -sign;
                break;
            case "KeyS":
                this._dir.z += sign;
                break;
            case "KeyA":
                this._dir.x += -sign;
                break;
            case "KeyD":
                this._dir.x += sign;
                break;
            case "KeyQ":
                this._dir.y += -sign;
                break;
            case "KeyE":
                this._dir.y += sign;
                break;
        }
        this._maxSpeed = event.shiftKey ? 0.1 : 0.02;
        this._speedIncrease = event.shiftKey ? 0.0001 : 0.000005;
        if (this._dir.equals(Vector3Const.zero))
            this._speed = this._minSpeed;
    }
    moveCallback(event) {
        // on macOS unfocused window might receive mouse events, but not keyboard events. This confuses user, so lets disable all events
        if (!document.hasFocus())
            return;
        return super.moveCallback(event);
    }
    async pick(event) {
        return event;
    }
    calculateRotationPoint(event) {
        this._rotationPoint = this._camera.position;
        super.calculateRotationPoint(event);
        this._keyHandle = this._keyObservable.subscribe();
        this._moveHandle = this._moveObservable.subscribe();
    }
    upCallback(event) {
        this._dir.set(0, 0, 0);
        if (this._keyHandle)
            this._keyHandle.unsubscribe();
        if (this._moveHandle)
            this._moveHandle.unsubscribe();
        return event;
    }
}
//# sourceMappingURL=Fly.js.map