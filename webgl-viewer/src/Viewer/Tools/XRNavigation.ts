import { Api } from "../Api";
import { Vector3, Matrix4, Scene, Quaternion } from "three";
import * as interfaces from "../../interfaces";
import { CameraSubject } from "../CameraSubject";

/**
 * Simple navigation in VR, based on WebXR.
 * NB: Experimental.
 */
export class XRNavigation implements interfaces.Tool {
    private _enabled: boolean;
    private _api: Api;
    private _camera: CameraSubject;
    private _scene: Scene;
    //private _session: any;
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

    get name(): interfaces.ToolName { return "xrnavigation"; }

    get enabled(): boolean { return this._enabled; }

    set enabled(value: boolean) {
        if (this._enabled === value) return;
        this._enabled = value;
        //if (value) this._session = this._api.renderingManager.renderer.xr.getSession();
    }

    private get _session(): any {
        return this._api.renderingManager.renderer.xr.getSession();
    }

    constructor(api: Api) {

        this._camera = api.camera;
        this._api = api;
        this._scene = api.scene;

        this._refOrientation = new Quaternion();
        const vrCam = this._api.renderingManager.vr.toVRCamera(this._camera.value);
        vrCam.getWorldQuaternion(this._refOrientation);
        this._refMatrix = vrCam.matrixWorld.clone();

    }

    update = (() => {
        const that = this;
        let previousTimestamp = 0;
        let delta = 0;
        return (timestamp: number) => {
            delta = timestamp - previousTimestamp;
            previousTimestamp = timestamp;
            if (that.enabled) that.move(delta);
        }
    })();

    private static hapticsPulse(sources: any[], intensity: number = 0.5, duration: number = 100): void {
        // TODO: Check/wait for support for this
        for (const source of sources) {
            if (!source.pad) continue;
            const pad = source.pad;
            if (pad && pad.hapticActuators &&
                pad.hapticActuators.length > 0 && pad.hapticActuators[0] &&
                pad.hapticActuators[0].pulse
            ) pad.hapticActuators[0].pulse(intensity, duration);
        }
    }

    private move(delta: number): void {
        const sources = this._session.inputSources;
        if (!sources) return;

        let axisSumX = 0.0;
        let axisSumY = 0.0;

        // https://www.w3.org/TR/webxr-gamepads-module-1/
        for (const source of sources) {
            const axes = source.gamepad ? source.gamepad.axes : undefined;
            if (axes) {
                axisSumX += axes[0];
                axisSumY -= axes[1];
                axisSumX += axes[2];
                axisSumY -= axes[3];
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
                XRNavigation.hapticsPulse(sources, 0.5, 100);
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
