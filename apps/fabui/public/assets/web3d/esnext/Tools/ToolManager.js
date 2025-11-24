import { Pan } from "./Pan.js";
import { Zoom } from "./Zoom.js";
import { Orbit } from "./Orbit.js";
import { Fly } from "./Fly.js";
import { XRNavigation } from "./XRNavigation.js";
import { SelectionTool } from "./SelectionTool.js";
import { AreaSelectionTool } from "./AreaSelectionTool.js";
import { debounceTime, filter, tap } from "rxjs/operators";
import { ApiContainer } from "../ApiContainer.js";
import { BehaviorSubject, Observable } from "rxjs";
import { PickingTool } from "./PickingTool.js";
import { GamepadNavigation } from "./GamepadNavigation.js";
import { CameraShortcuts } from "./CameraShortcuts.js";
import { PanoramaControls } from "./PanoramaControls.js";
import { Key } from "ts-key-enum";
import { Walk } from "./Walk.js";
import { FPSNavigation } from "./FPSNavigation.js";
import { ModelTransformTool } from "./ModelTransformTool.js";
import { ClipPlaneTool } from "./ClipPlaneTool.js";
import { ClipBoxTool } from "./ClipBoxTool.js";
export class ToolManager {
    _api;
    tools = new ApiContainer();
    _activeTool;
    _disabledTools = [];
    cancelObservable = new Observable();
    constructor(_api, publicCamera) {
        this._api = _api;
        // Navigation tools
        this.addTool(new Orbit(this._api));
        this.addTool(new Fly(this._api.inputHandler, this._api.camera));
        this.addTool(new Walk(this._api.inputHandler, this._api.camera));
        this.addTool(new FPSNavigation(this._api));
        this.addTool(new Pan(this._api));
        this.addTool(new Zoom(this._api));
        this.addTool(new PanoramaControls(this._api));
        this.addTool(new CameraShortcuts(this._api, publicCamera));
        this.addTool(new XRNavigation(this._api));
        this.addTool(new GamepadNavigation(this._api));
        // Interaction tools
        this.addTool(new SelectionTool(this._api));
        this.addTool(new AreaSelectionTool(this._api));
        this.addTool(new PickingTool(this._api.inputHandler, this._api.cursor, this._api.eventDispatcher));
        this.addTool(new ModelTransformTool(this._api));
        this.addTool(new ClipPlaneTool(this._api.inputHandler, this._api, this._api.settingsDispatcher.settings));
        this.addTool(new ClipBoxTool(this._api.inputHandler, this._api, this._api.settingsDispatcher.settings));
        this.activateDefaultTool();
        this._startEmittingNavigationEvents();
        this._subscribeToDragging();
        this._subscribeCancel();
    }
    _subscribeCancel() {
        this.cancelObservable = this._api.inputHandler.keyDown$.pipe(filter(e => e.code === Key.Escape), tap(e => {
            if (this._activeTool) {
                e.preventDefault();
                this._activeTool.cancel();
            }
        }));
        this.cancelObservable.subscribe();
    }
    _startEmittingNavigationEvents() {
        let navStarted = false;
        const cameraSubject = new BehaviorSubject(this._api.camera);
        this._api.camera.subscribe(() => cameraSubject.next(this._api.camera));
        cameraSubject.pipe(tap(() => {
            if (!navStarted)
                this._api.eventDispatcher.navigation(true);
            navStarted = true;
        }), debounceTime(100), tap(() => {
            this._api.eventDispatcher.navigation(false);
            navStarted = false;
        })).subscribe();
    }
    _subscribeToDragging() {
        this._api.eventDispatcher.subscribe("dragstart" /* Web3DEventName.DragStart */, e => this._disableConflictingTools(e));
        this._api.eventDispatcher.subscribe("dragend" /* Web3DEventName.DragEnd */, () => this.enableTools());
    }
    _disableConflictingTools(e) {
        for (const toolName in this.tools) {
            if (!this.tools.hasOwnProperty(toolName))
                continue;
            const tool = this.tools[toolName];
            if (tool === e.detail)
                continue;
            // disable conflicting tools
            if (tool.inputsEnabled) {
                tool.inputsEnabled = false;
                this._disabledTools.push(tool);
            }
        }
    }
    disableTools() {
        for (const toolName in this.tools) {
            if (!this.tools.hasOwnProperty(toolName))
                continue;
            const tool = this.tools[toolName];
            if (tool.inputsEnabled) {
                tool.inputsEnabled = false;
                this._disabledTools.push(tool);
            }
        }
    }
    enableTools() {
        for (const tool of this._disabledTools)
            tool.inputsEnabled = true;
        this._disabledTools.length = 0;
    }
    addTool(tool) {
        if (this.tools.hasOwnProperty(tool.name))
            throw new Error(`Tool ${tool.name} already exists`);
        this.tools[tool.name] = tool;
    }
    activateDefaultTool() {
        this.activeTool = "selection";
    }
    set activeTool(toolName) {
        if (this._activeTool) {
            this._activeTool.enabled = false;
            this._activeTool.onCancelled = undefined;
        }
        this._activeTool = this.tools[toolName];
        if (!this._activeTool)
            throw new Error("Tool not found " + toolName);
        this._activeTool.enabled = true;
        this._activeTool.onCancelled = () => this.activateDefaultTool();
        this._api.eventDispatcher.dispatch(new CustomEvent("active-tool-changed" /* Web3DEventName.ActiveToolChanged */));
    }
    get activeTool() {
        return this._activeTool.name;
    }
}
//# sourceMappingURL=ToolManager.js.map