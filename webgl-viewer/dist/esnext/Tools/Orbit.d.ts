import { InputHandler, PointerInput } from "../InputHandler";
import { Vector3, Vector2, Box3 } from "three";
import { BehaviorSubject } from "rxjs";
import { WVCamera } from "../Rendering/WVCamera";
import { SinglePointerTool } from "./SinglePointerTool";
export declare abstract class AbstractOrbit extends SinglePointerTool {
    protected inputs: InputHandler;
    protected EPS: number;
    protected _camera: WVCamera;
    private _dragHandle;
    private dragObservable;
    private _offset;
    protected _originalPosition: Vector3;
    protected _originalDirection: Vector3;
    protected _originalUp: Vector3;
    protected _rotationPoint: Vector3;
    protected calculatingRotationPoint: boolean;
    protected _startPoint: Vector2;
    protected constructor(inputs: InputHandler, camera: WVCamera);
    set enabled(enabled: boolean);
    get enabled(): boolean;
    protected downCallback(event: PointerInput): PointerInput;
    protected moveCallback(event: PointerInput): PointerInput;
    protected abstract upCallback(event: PointerInput): PointerInput;
    protected calculateRotationPoint(event: PointerInput): void;
    protected translateCamera(delta: Vector2, sphericalDirection: Vector2): void;
    updateOriginalCamera: () => void;
}
export declare class Orbit extends AbstractOrbit {
    private _worldBoundingBox;
    static get Name(): string;
    useWorldCenter: boolean;
    get name(): string;
    constructor(inputs: InputHandler, camera: WVCamera, _worldBoundingBox: BehaviorSubject<Box3>);
    protected calculateRotationPoint(event: PointerInput): void;
    upCallback(event: PointerInput): PointerInput;
}
