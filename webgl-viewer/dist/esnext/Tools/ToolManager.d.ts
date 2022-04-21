import { Tool } from "../common";
import { Api } from "../Api";
import { ApiContainer } from "../ApiContainer";
import { PublicCamera } from "../PublicCamera";
export declare class ToolManager {
    private _api;
    tools: ApiContainer<Tool>;
    private _camera;
    private _activeTool;
    private _conflictingTools;
    constructor(_api: Api, publicCamera: PublicCamera);
    private _startEmittingNavigationEvents;
    private _subscribeToDragging;
    private _disableConflictingTools;
    private _enableConflictingTools;
    addTool(tool: Tool): void;
    activateDefaultTool(): void;
    set activeTool(toolName: string);
    get activeTool(): string;
}
