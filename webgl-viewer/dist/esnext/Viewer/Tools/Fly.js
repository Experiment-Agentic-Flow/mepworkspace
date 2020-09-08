import { Vector3 } from "three";
import { AbstractOrbit } from "./Orbit";
import { tap, pairwise } from "rxjs/operators";
import { merge, animationFrameScheduler } from "rxjs";
import { msElapsed } from "../Animation";
import { Vector3Const } from "../Helpers/Utils";
export class Fly extends AbstractOrbit {
    constructor(inputs, camera) {
        super(inputs, camera);
        this._dir = new Vector3();
        this._fly = new Vector3();
        this._speedIncrease = 0.00001;
        this._minSpeed = 0.003;
        this._maxSpeed = 0.02;
        this._speed = this._minSpeed;
        this.mouseButton = 2 /* right */;
        this.touchCount = 3;
        this._keyBehavior = merge(inputs.keyDown$, inputs.keyUp$).pipe(tap(e => this.processKey(e)));
        this._moveBehaviour = msElapsed(animationFrameScheduler).pipe(pairwise(), tap(t => this.move(t[1] - t[0])));
        this.enabled = true;
    }
    get name() {
        return "fly";
    }
    move(delta) {
        if (this._dir.lengthSq() === 0)
            return;
        this._speed = Math.min(this._speed + delta * this._speedIncrease, this._maxSpeed);
        this._fly.copy(this._dir).multiplyScalar(delta * this._speed);
        this._fly.applyQuaternion(this._camera.quaternion);
        this._camera.position.add(this._fly);
        this._camera.next(this._camera.value);
    }
    processKey(event) {
        const sign = event.type === "keydown" ? 1 : -1;
        switch (event.key.toLowerCase()) {
            case "w":
                this._dir.z += sign;
                break;
            case "s":
                this._dir.z += -sign;
                break;
            case "a":
                this._dir.x += sign;
                break;
            case "d":
                this._dir.x += -sign;
                break;
            case "q":
                this._dir.y += -sign;
                break;
            case "e":
                this._dir.y += sign;
                break;
        }
        this._maxSpeed = event.shiftKey ? 0.1 : 0.02;
        this._speedIncrease = event.shiftKey ? 0.0001 : 0.00001;
        if (this._dir.equals(Vector3Const.zero))
            this._speed = this._minSpeed;
    }
    moveCallback(event) {
        // on macOS unfocused window might receive mouse events, but not keyboard events. This confuses user, so lets disable all events
        if (!document.hasFocus())
            return null;
        return super.moveCallback(event);
    }
    async pick(event) {
        return event;
    }
    downCallback(event) {
        this._rotationPoint = this._camera.position;
        super.downCallback(event);
        this._keyHandle = this._keyBehavior.subscribe();
        this._moveHandle = this._moveBehaviour.subscribe();
        return event;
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