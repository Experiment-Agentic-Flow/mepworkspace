import { Vector3 } from "three";
import { AbstractOrbit } from "./Orbit.js";
import { tap, pairwise } from "rxjs/operators";
import { merge, animationFrameScheduler } from "rxjs";
import { msElapsed } from "../Animation.js";
import { Vector3Const } from "../Helpers/common-utils.js";
export class Fly extends AbstractOrbit {
    static get Name() { return "fly"; }
    _keyHandle;
    _keyObservable;
    _moveHandle;
    _moveObservable;
    _dir = new Vector3();
    _fly = new Vector3();
    keys;
    acceleration = 0.000005;
    _acceleration = this.acceleration;
    _maxSpeed = 0;
    _minSpeed = 0.002;
    _speed = this._minSpeed;
    get name() {
        return Fly.Name;
    }
    constructor(inputs, camera) {
        super(inputs, camera);
        this.keys = new Map([
            ["KeyW", { axis: "z", sign: -1 }],
            ["KeyS", { axis: "z", sign: 1 }],
            ["KeyA", { axis: "x", sign: -1 }],
            ["KeyD", { axis: "x", sign: 1 }],
            ["KeyQ", { axis: "y", sign: -1 }],
            ["KeyE", { axis: "y", sign: 1 }],
        ]);
        this.mouseButton = 2 /* MouseButton.right */;
        this.touchCount = 3;
        this._keyObservable = merge(inputs.keyDown$, inputs.keyUp$).pipe(tap(e => this.processKey(e)));
        this._moveObservable = msElapsed(animationFrameScheduler).pipe(pairwise(), tap(t => this.move(t[1] - t[0])));
        this.enabled = true;
    }
    get enabled() {
        return super.enabled;
    }
    set enabled(enabled) {
        super.enabled = enabled;
        if (this._keyHandle)
            this._keyHandle.unsubscribe();
        if (this._moveHandle)
            this._moveHandle.unsubscribe();
        if (!enabled)
            return;
        this._keyHandle = this._keyObservable.subscribe();
        this._moveHandle = this._moveObservable.subscribe();
    }
    move(delta) {
        if (this._dir.lengthSq() === 0 || !this._rotationPoint)
            return;
        this._speed = Math.min(this._speed + delta * this._acceleration, this._maxSpeed);
        this._fly.copy(this._dir).multiplyScalar(delta * this._speed);
        this._fly.applyQuaternion(this._camera.quaternion);
        this._camera.position.add(this._fly);
        this._camera.callListeners();
    }
    processKey(event) {
        const setAcceleration = (shiftDown) => {
            this._maxSpeed = shiftDown ? this.acceleration * 4000 * 5 : this.acceleration * 4000;
            this._acceleration = shiftDown ? this.acceleration * 20 : this.acceleration;
        };
        if (this.keys.has(event.code)) {
            const desc = this.keys.get(event.code);
            if (event.type === "keydown") {
                this._dir[desc.axis] = desc.sign;
            }
            else {
                if (this._dir[desc.axis] === desc.sign)
                    this._dir[desc.axis] = 0;
            }
            setAcceleration(event.shiftKey);
            if (this._dir.equals(Vector3Const.zero))
                this._speed = this._minSpeed;
        }
        else if (event.code === "ShiftLeft") {
            setAcceleration(event.type === "keydown");
        }
    }
    async moveCallback(event) {
        // on macOS unfocused window might receive mouse events, but not keyboard events. This confuses user, so let's disable all events
        if (!document.hasFocus())
            return;
        return super.moveCallback(event);
    }
    async pick(event) {
        return event;
    }
    async calculateRotationPoint(event) {
        this._rotationPoint = this._camera.position;
        await super.calculateRotationPoint(event);
    }
}
//# sourceMappingURL=Fly.js.map