import { Vector2 } from "three";
export declare class TouchscreenJoystick {
    private value;
    readonly container: HTMLElement;
    private readonly joystick;
    private readonly touchStartPos;
    private active;
    constructor();
    /**
     * Sets the target vector that the joystick will write its values to.
     * @param target The target vector
     */
    setTargetVector(target: Vector2): void;
    static detectTouchscreen(): boolean;
    private updateUI;
}
