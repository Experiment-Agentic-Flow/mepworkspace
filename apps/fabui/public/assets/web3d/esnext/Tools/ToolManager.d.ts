import { Api } from "../Api.js";
import { ApiContainer } from "../ApiContainer.js";
import { PublicCamera } from "../PublicCamera.js";
import { Tool } from "./Tool.js";
export declare class ToolManager {
    private _api;
    tools: ApiContainer<Tool>;
    private _activeTool;
    private _disabledTools;
    private cancelObservable;
    constructor(_api: Api, publicCamera: PublicCamera);
    private _subscribeCancel;
    private _startEmittingNavigationEvents;
    private _subscribeToDragging;
    private _disableConflictingTools;
    disableTools(): void;
    enableTools(): void;
    addTool(tool: Tool): void;
    activateDefaultTool(): void;
    set activeTool(toolName: string);
    get activeTool(): string;
}
