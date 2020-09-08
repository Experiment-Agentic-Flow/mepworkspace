import { InputHandler } from "../InputHandler";
import * as interfaces from "../../interfaces";
import { CameraSubject } from "../CameraSubject";
import { SinglePointerTool } from "./SinglePointerTool";
export declare class Pan extends SinglePointerTool {
    private _inputs;
    private _camera;
    private _container;
    private _dragBehavior;
    private _speed;
    private _dragHandle;
    private previousEvent;
    get name(): interfaces.ToolName;
    constructor(_inputs: InputHandler, _camera: CameraSubject, _container: HTMLElement);
    private set speed(value);
    private _downCallback;
    private moveCallback;
    set enabled(enabled: boolean);
    get enabled(): boolean;
}
