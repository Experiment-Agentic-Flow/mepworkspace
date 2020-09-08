import { Api } from "../Api";
import * as interfaces from "../../interfaces";
/**
 * Simple navigation in VR, based on WebXR.
 * NB: Experimental.
 */
export declare class XRNavigation implements interfaces.Tool {
    private _enabled;
    private _api;
    private _camera;
    private _scene;
    private _speed;
    private _refOrientation;
    private _refMatrix;
    private _artificialRotationInProgress;
    private _artificialRotation;
    private _accelerating;
    private readonly BASE_SPEED;
    private readonly ACC;
    private readonly ARTIFICIAL_ROT_ANGLE;
    private readonly ACCELERATION_THRESHOLD;
    private readonly INSTANT_BREAK_THRESHOLD;
    get name(): interfaces.ToolName;
    get enabled(): boolean;
    set enabled(value: boolean);
    private get _session();
    constructor(api: Api);
    update: (timestamp: number) => void;
    private static hapticsPulse;
    private move;
}
