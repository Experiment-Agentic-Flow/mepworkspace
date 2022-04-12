import { InputHandler, PointerInput } from "../InputHandler";
import { WVCamera } from "../Rendering/WVCamera";
import { AbstractOrbit } from "./Orbit";
export declare class Fly extends AbstractOrbit {
    static get Name(): string;
    private _keyHandle;
    private _keyObservable;
    private _moveHandle;
    private _moveObservable;
    private _dir;
    private _fly;
    private _speedIncrease;
    private _minSpeed;
    private _maxSpeed;
    private _speed;
    get name(): string;
    constructor(inputs: InputHandler, camera: WVCamera);
    private move;
    private processKey;
    protected moveCallback(event: PointerInput): PointerInput;
    protected pick(event: PointerInput): Promise<PointerInput>;
    protected calculateRotationPoint(event: PointerInput): void;
    upCallback(event: PointerInput): PointerInput;
}
