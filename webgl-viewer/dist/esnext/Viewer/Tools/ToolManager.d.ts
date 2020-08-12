import { Tool } from "../../interfaces";
import { Api } from "../Api";
import { ToolName } from "../../interfaces";
import { ApiContainer } from "../ApiContainer";
export declare class ToolManager {
    private _api;
    tools: ApiContainer<Tool>;
    private _camera;
    private _activeTool;
    constructor(_api: Api);
    private _startEmittingNavigationEvents;
    addTool(tool: Tool): void;
    activateDefaultTool(): void;
    set activeTool(toolName: ToolName);
    get activeTool(): ToolName;
}
