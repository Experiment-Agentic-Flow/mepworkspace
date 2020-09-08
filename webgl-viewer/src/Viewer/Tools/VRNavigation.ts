import { Api } from "../Api";
import { Vector3, Matrix4, Scene, Quaternion } from "three";
import * as interfaces from "../../interfaces";
import { CameraSubject } from "../CameraSubject";
import { animationFrameScheduler } from "rxjs";
import { tap, pairwise } from "rxjs/operators";
import { msElapsed } from "../Animation";

/**
 * @deprecated This has been replaced by XRNavigation. Remove?
 * Simple navigation in VR, based on the GamePad API
 */
export class VRNavigation implements interfaces.Tool {
    enabled: boolean;
    private _api: Api;
    private _camera: CameraSubject;
    private _scene: Scene;
    private _supportedControllers: string[] = [
        "Oculus Touch (Right)",
        "Oculus Touch (Left)",
        "Gear VR Touchpad",
        "Gear VR Controller",
    ];

    private _speed: number = 0;
    private _refOrientation: Quaternion;
    private _refMatrix: Matrix4;
    private _artificialRotationInProgress: boolean = false;
    private _artificialRotation: number = 0;
    private _accelerating: boolean = false;

    private readonly BASE_SPEED = 0.015;
    private readonly ACC = 50e-6;
    private readonly ARTIFICIAL_ROT_ANGLE = Math.PI/8;
    private readonly ACCELERATION_THRESHOLD = 0.75;
    private readonly INSTANT_BREAK_THRESHOLD = 0.05;

    get name(): interfaces.ToolName {
        return "vrnavigation";
    }

    constructor(api: Api) {
        this._camera = api.camera;
        this._api = api;
        this._scene = api.scene;

        this._refOrientation = new Quaternion();
        const vrCam = this._api.renderingManager.vr.toVRCamera(this._camera.value);
        vrCam.getWorldQuaternion(this._refOrientation);
        this._refMatrix = vrCam.matrixWorld.clone();

        msElapsed(animationFrameScheduler).pipe(
            pairwise(),
            tap(t => this.move(t[1] - t[0]))
        ).subscribe();

        // Listen to GamePad API connecting a gamepad:
        window.addEventListener("gamepadconnected", ev => {
            const e = ev as GamepadEvent;
            const supported: boolean = this._supportedControllers.indexOf(e.gamepad.id) >= 0;
            // tslint:disable-next-line:no-console
            console.log(`${ supported ? "Supported" : "Unsupported"} gamepad connected from ${ e.gamepad.index }: ${ e.gamepad.id }`);
        });

    }

    private static hapticsPulse(pads: Gamepad|Gamepad[], intensity: number = 0.5, duration: number = 100): void {
        if (pads instanceof Gamepad)
            pads = [pads];
        for (const pad of pads) {
            if (pad && pad.hapticActuators && pad.hapticActuators.length > 0 && pad.hapticActuators[0])
                pad.hapticActuators[0].pulse(intensity, duration);
        }

    }

    private move(delta: number): void {
        if (!this.enabled || !window.navigator || !window.navigator.getGamepads) return;

        const gamePads = window.navigator.getGamepads();
        let axisSumX = 0.0;
        let axisSumY = 0.0;

        // All gamepads are equal:
        for (const pad of gamePads) {
            // But some are more equal than others:
            if (pad && this._supportedControllers.indexOf(pad.id) >= 0) {
                axisSumX += pad.axes[0];
                axisSumY -= pad.axes[1];
            }
        }

        const vrCam = this._api.renderingManager.vr.toVRCamera(this._camera.value);
        const camOrientation = new Quaternion();
        vrCam.getWorldQuaternion(camOrientation);

        const camDir = new Vector3(0,0,-1)
                .applyQuaternion(camOrientation);

        // Instant breaking
        if (this._speed > 0 && axisSumY < this.INSTANT_BREAK_THRESHOLD || this._speed < 0 && axisSumY > -this.INSTANT_BREAK_THRESHOLD)
            this._speed = 0;

        // Accelerating
        if (Math.abs(axisSumY) > this.ACCELERATION_THRESHOLD) {
            this._speed += axisSumY * Math.abs(Math.pow(axisSumY, 2)) * this.ACC * delta;
            this._accelerating = true;
        } else {
            this._speed *= Math.pow(Math.abs(axisSumY), 0.01 * delta);
            this._accelerating = false;
        }

        // Navigation:
        const baseSpeed = this.BASE_SPEED * axisSumY * Math.min(axisSumY*axisSumY, 0.2);
        const dTot = (baseSpeed + this._speed) * delta;
        this._camera.position.add(camDir.clone().multiplyScalar(dTot));

        // Artificial rotation:
        let artificialRotationDelta = 0.0;
        if (Math.abs(axisSumY) < 0.25 && Math.abs(axisSumX) > 0.75) {
            if (!this._artificialRotationInProgress) {
                VRNavigation.hapticsPulse(gamePads, 0.5, 100);
                this._artificialRotationInProgress = true;
                artificialRotationDelta -= Math.sign(axisSumX) * this.ARTIFICIAL_ROT_ANGLE;
            }
        }
        if (Math.abs(axisSumX) < 0.7) {
            this._artificialRotationInProgress = false;
        }
        this._artificialRotation += artificialRotationDelta;
        const newCamDir = new Vector3();
        this._camera.getWorldDirection(newCamDir);
        newCamDir.applyAxisAngle(new Vector3(0,0,1), artificialRotationDelta);
        const camPos = new Vector3();
        this._camera.getWorldPosition(camPos);
        this._camera.lookAt(camPos.clone().add(newCamDir));
    }

}
