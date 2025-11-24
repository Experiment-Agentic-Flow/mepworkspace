import { Fly } from "./Fly.js";
import { Euler, Quaternion, Vector2 } from "three";
import { DirectionToSpherical } from "../Helpers/utils.js";
import { Key } from "ts-key-enum";
export class Walk extends Fly {
    static get Name() { return "walk"; }
    mouseSubscription;
    get name() {
        return Walk.Name;
    }
    constructor(inputs, camera) {
        super(inputs, camera);
        this.keys.set(Key.ArrowUp, { axis: "z", sign: -1 });
        this.keys.set(Key.ArrowDown, { axis: "z", sign: 1 });
        this.keys.set(Key.ArrowLeft, { axis: "rot", sign: 1 });
        this.keys.set(Key.ArrowRight, { axis: "rot", sign: -1 });
        this.mouseButton = 0 /* MouseButton.left */;
        this.touchCount = 1;
        this.enabled = false;
    }
    async lock() {
        await document.body.requestPointerLock();
    }
    onLockChange = () => {
        if (document.pointerLockElement) {
            this.calculateRotationPoint(undefined);
            this.mouseSubscription = this.inputs.pointerMove$.subscribe((event) => {
                const e = event.originalEvent;
                this.updateOriginalCamera();
                const sphericalDirection = DirectionToSpherical(this._originalDirection, this._originalUp);
                this.translateCamera(new Vector2(e.movementX, e.movementY), sphericalDirection);
                this._camera.callListeners();
            });
        }
        else {
            if (this.mouseSubscription)
                this.mouseSubscription.unsubscribe();
        }
    };
    set enabled(enabled) {
        super.enabled = enabled;
        if (enabled)
            document.addEventListener("pointerlockchange", this.onLockChange);
        else
            document.removeEventListener("pointerlockchange", this.onLockChange);
    }
    move(delta) {
        if (this._dir.lengthSq() > 0) {
            this._speed = Math.min(this._speed + delta * this._acceleration, this._maxSpeed);
            this._fly.copy(this._dir);
            this._fly.y = 0;
            this._fly.applyQuaternion(this._camera.quaternion);
            this._fly.z = this._dir.y;
            this._fly.multiplyScalar(delta * this._speed);
            this._camera.position.add(this._fly);
            this._camera.callListeners();
        }
        const rot = this._dir.rot;
        if (rot) {
            this._camera.quaternion.premultiply(new Quaternion().setFromEuler(new Euler(0, 0, delta * rot * 0.001)));
            this._camera.callListeners();
        }
    }
}
//# sourceMappingURL=Walk.js.map