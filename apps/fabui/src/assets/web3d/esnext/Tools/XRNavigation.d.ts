import { Api } from "../Api.js";
import { Tool } from "./Tool.js";
/**
 * Simple navigation in VR, based on WebXR and the GamePad API
 * NB: Experimental.
 */
export declare class XRNavigation extends Tool {
    static get Name(): string;
    hapticsEnabled: boolean;
    useRealControllerModels: boolean;
    teleportEnabled: boolean;
    private _enabled;
    private _initialized;
    private _api;
    private _speed;
    private _refOrientation;
    private _artificialRotationInProgress;
    private _artificialRotation;
    private vrCam;
    private cameraRig;
    private controllerContainer;
    private raycaster;
    private readonly BASE_SPEED;
    private readonly ACC;
    private readonly ARTIFICIAL_ROT_ANGLE;
    private readonly ACCELERATION_THRESHOLD;
    private readonly INSTANT_BRAKE_THRESHOLD;
    get name(): string;
    get enabled(): boolean;
    set enabled(value: boolean);
    private get _session();
    constructor(api: Api);
    private initialize;
    private disable;
    update: (timestamp: number) => void;
    private hapticsPulse;
    private onSelect;
    private onSqueeze;
    private dispatchButtonEvent;
    private move;
    private createControllerObject;
    private getRay;
    private pick;
}
