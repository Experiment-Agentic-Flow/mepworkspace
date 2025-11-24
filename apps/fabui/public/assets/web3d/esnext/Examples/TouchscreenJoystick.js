import { Vector2 } from "three";
export class TouchscreenJoystick {
    value = new Vector2();
    container;
    joystick;
    touchStartPos = new Vector2();
    active = false;
    constructor() {
        this.container = document.createElement("div");
        this.container.style.cssText = `
            position: fixed;
            right:  50px;
            bottom: 50px;
            width: min(20vw, 20vh);
            height: min(20vw, 20vh);
            border-radius: min(100vw, 100vh);
            border: 8px solid rgba(0,0,0,0.3);
            touch-action: none;
        `;
        this.joystick = document.createElement("div");
        this.joystick.style.cssText = `
            position: absolute;
            transform: translate(-50%, 50%);
            bottom: 50%;
            left: 50%;
            width: 40%;
            height: 40%;
            border-radius: min(100vw, 100vh);
            background-color: rgba(0,0,0,0.4);
        `;
        this.container.append(this.joystick);
        this.container.addEventListener("pointerdown", e => {
            this.active = true;
            this.touchStartPos.set(e.clientX, -e.clientY);
            this.container.setPointerCapture(e.pointerId);
        });
        this.container.addEventListener("pointerup", e => {
            this.active = false;
            this.container.releasePointerCapture(e.pointerId);
            this.value.set(0, 0);
            this.updateUI();
        });
        this.container.addEventListener("pointermove", e => {
            if (!this.active)
                return;
            this.value.set(e.clientX, -e.clientY).sub(this.touchStartPos).divideScalar(this.container.clientWidth / window.devicePixelRatio);
            if (this.value.lengthSq() > 1)
                this.value.normalize();
            this.updateUI();
        });
    }
    /**
     * Sets the target vector that the joystick will write its values to.
     * @param target The target vector
     */
    setTargetVector(target) {
        this.value = target;
    }
    static detectTouchscreen() {
        return window.navigator && window.navigator.maxTouchPoints > 0;
    }
    updateUI() {
        this.joystick.style.left = (50 * (this.value.x + 1)) + "%";
        this.joystick.style.bottom = (50 * (this.value.y + 1)) + "%";
    }
}
//# sourceMappingURL=TouchscreenJoystick.js.map