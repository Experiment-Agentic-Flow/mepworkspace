import { InputHandler, PointerInput } from "../InputHandler.js";
import { Vector3, Vector2 } from "three";
import { Observable, Subscription } from "rxjs";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Api } from "../Api.js";
export declare abstract class AbstractOrbit extends SinglePointerTool {
    protected inputs: InputHandler;
    protected EPS: number;
    rotationSpeed: Vector2;
    protected _camera: Web3DCamera;
    protected _dragHandle: Subscription;
    protected dragObservable: Observable<PointerInput>;
    private _offset;
    protected _originalPosition: Vector3;
    protected _originalDirection: Vector3;
    protected _originalUp: Vector3;
    protected _rotationPoint: Vector3;
    protected calculatingRotationPoint: boolean;
    protected _startEvent: PointerInput;
    protected constructor(inputs: InputHandler, camera: Web3DCamera);
    set enabled(enabled: boolean);
    get enabled(): boolean;
    protected downCallback(event: PointerInput): PointerInput;
    protected moveCallback(event: PointerInput): Promise<void>;
    protected upCallback(event: PointerInput): PointerInput;
    protected calculateRotationPoint(event: PointerInput): Promise<void>;
    protected translateCamera(delta: Vector2, sphericalDirection: Vector2): void;
    protected updateOriginalCamera: () => void;
}
export declare class Orbit extends AbstractOrbit {
    private _api;
    static get Name(): string;
    useWorldCenter: boolean;
    get name(): string;
    set enabled(enabled: boolean);
    get enabled(): boolean;
    constructor(_api: Api);
    protected calculateRotationPoint(event: PointerInput): Promise<void>;
    protected upCallback(event: PointerInput): PointerInput;
}
