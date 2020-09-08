import * as interfaces from "../../interfaces";
import { InputHandler, PointerInput } from "../InputHandler";
import { CameraSubject } from "../CameraSubject";
import { AbstractOrbit } from "./Orbit";
export declare class Fly extends AbstractOrbit {
    private _keyHandle;
    private _keyBehavior;
    private _moveHandle;
    private _moveBehaviour;
    private _dir;
    private _fly;
    private _speedIncrease;
    private _minSpeed;
    private _maxSpeed;
    private _speed;
    get name(): interfaces.ToolName;
    constructor(inputs: InputHandler, camera: CameraSubject);
    private move;
    private processKey;
    protected moveCallback(event: PointerInput): PointerInput;
    protected pick(event: PointerInput): Promise<PointerInput>;
    downCallback(event: PointerInput): PointerInput;
    upCallback(event: PointerInput): PointerInput;
}
