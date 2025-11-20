import { Api } from "../Api.js";
import { Tool } from "./Tool.js";
export declare class GamepadNavigation extends Tool {
    static get Name(): string;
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
    private observable;
    private readonly BASE_SPEED;
    private readonly ACC;
    private readonly ARTIFICIAL_ROT_ANGLE;
    private readonly ACCELERATION_THRESHOLD;
    private readonly INSTANT_BREAK_THRESHOLD;
    get enabled(): boolean;
    set enabled(value: boolean);
    get name(): string;
    constructor(api: Api);
    private move;
}
