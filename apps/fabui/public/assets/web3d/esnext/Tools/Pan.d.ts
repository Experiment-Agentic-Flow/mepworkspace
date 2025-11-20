import { PointerInput } from "../InputHandler.js";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Api } from "../Api.js";
export declare class Pan extends SinglePointerTool {
    private _api;
    static get Name(): string;
    private _dragObservable;
    private _speed;
    private _dragHandle;
    private previousEvent;
    get name(): string;
    constructor(_api: Api);
    private set speed(value);
    private _downCallback;
    private moveCallback;
    upCallback(event: PointerInput): PointerInput;
    set enabled(enabled: boolean);
    get enabled(): boolean;
}
