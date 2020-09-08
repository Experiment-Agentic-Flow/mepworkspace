import { Api } from "../Api";
import * as interfaces from "../../interfaces";
/**
 * @deprecated This has been replaced by XRNavigation. Remove?
 * Simple navigation in VR, based on the GamePad API
 */
export declare class VRNavigation implements interfaces.Tool {
    enabled: boolean;
    private _api;
    private _camera;
    private _scene;
    private _supportedControllers;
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
    constructor(api: Api);
    private static hapticsPulse;
    private move;
}
