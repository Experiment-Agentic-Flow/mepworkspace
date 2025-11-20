import { Vector3 } from "three";
import { InputHandler, PointerInput } from "../InputHandler.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { AbstractOrbit } from "./Orbit.js";
import { Observable, Subscription } from "rxjs";
interface KeyDesc {
    axis: string;
    sign: number;
}
export declare class Fly extends AbstractOrbit {
    static get Name(): string;
    protected _keyHandle: Subscription;
    protected _keyObservable: Observable<KeyboardEvent>;
    private _moveHandle;
    private _moveObservable;
    protected _dir: Vector3;
    protected _fly: Vector3;
    protected keys: Map<string, KeyDesc>;
    acceleration: number;
    protected _acceleration: number;
    protected _maxSpeed: number;
    protected _minSpeed: number;
    protected _speed: number;
    get name(): string;
    constructor(inputs: InputHandler, camera: Web3DCamera);
    get enabled(): boolean;
    set enabled(enabled: boolean);
    protected move(delta: number): void;
    protected processKey(event: KeyboardEvent): void;
    protected moveCallback(event: PointerInput): Promise<void>;
    protected pick(event: PointerInput): Promise<PointerInput>;
    protected calculateRotationPoint(event: PointerInput): Promise<void>;
}
export {};
