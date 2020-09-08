import { InputHandler, PointerInput } from "../InputHandler";
import { Vector3, Vector2, Box3 } from "three";
import * as interfaces from "../../interfaces";
import { BehaviorSubject } from "rxjs";
import { CameraSubject } from "../CameraSubject";
import { SinglePointerTool } from "./SinglePointerTool";
export declare abstract class AbstractOrbit extends SinglePointerTool {
    private inputs;
    protected EPS: number;
    protected _camera: CameraSubject;
    private _dragHandle;
    private dragBehavior;
    private _offset;
    protected _originalPosition: Vector3;
    protected _originalDirection: Vector3;
    protected _originalUp: Vector3;
    protected _rotationPoint: Vector3;
    protected _startPoint: Vector2;
    abstract name: interfaces.ToolName;
    protected constructor(inputs: InputHandler, camera: CameraSubject);
    set enabled(enabled: boolean);
    get enabled(): boolean;
    protected pick(event: PointerInput): Promise<PointerInput>;
    protected downCallback(event: PointerInput): PointerInput;
    protected moveCallback(event: PointerInput): PointerInput;
    protected abstract upCallback(event: PointerInput): PointerInput;
    protected translateCamera(delta: Vector2, sphericalDirection: Vector2): void;
    updateOriginalCamera: () => void;
}
export declare class Orbit extends AbstractOrbit {
    private _worldBoundingBox;
    useWorldCenter: boolean;
    get name(): interfaces.ToolName;
    constructor(inputs: InputHandler, camera: CameraSubject, _worldBoundingBox: BehaviorSubject<Box3>);
    protected pick(event: PointerInput): Promise<PointerInput>;
    downCallback(event: PointerInput): PointerInput;
    upCallback(event: PointerInput): PointerInput;
}
