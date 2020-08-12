import { Pan } from "./Pan";
import { Zoom } from "./Zoom";
import { Orbit } from "./Orbit";
import { Fly } from "./Fly";
import { XRNavigation } from "./XRNavigation";
import { SelectionTool } from "./SelectionTool";
import { AreaSelectionTool } from "./AreaSelectionTool";
import { debounceTime, tap } from "rxjs/operators";
import { ApiContainer } from "../ApiContainer";
export class ToolManager {
    constructor(_api) {
        this._api = _api;
        this.tools = new ApiContainer();
        this._camera = this._api.camera;
        // Navigation tools
        this.addTool(new Orbit(this._api.inputHandler, _api.camera, _api.models.worldBoundingBox));
        this.addTool(new Fly(this._api.inputHandler, _api.camera));
        this.addTool(new Pan(this._api.inputHandler, _api.camera, _api.container));
        this.addTool(new Zoom(this._api));
        this.addTool(new XRNavigation(this._api));
        // Interaction tools
        this.addTool(new SelectionTool(this._api.inputHandler, _api.selection, _api.eventDispatcher, _api.settings));
        this.addTool(new AreaSelectionTool(this._api.inputHandler, _api.selection, this._api.settings, this.tools));
        this.activateDefaultTool();
        this._startEmittingNavigationEvents();
    }
    _startEmittingNavigationEvents() {
        let navStarted = false;
        this._api.camera.pipe(tap(() => {
            if (!navStarted)
                this._api.eventDispatcher.navigation(true);
            navStarted = true;
        }), debounceTime(200), tap(() => {
            this._api.eventDispatcher.navigation(false);
            navStarted = false;
        })).subscribe();
    }
    addTool(tool) {
        if (this.tools.hasOwnProperty(tool.name))
            throw new Error(`Tool ${tool.name} already exists`);
        this.tools[tool.name] = tool;
        tool.onFinished = () => this.activateDefaultTool();
    }
    activateDefaultTool() {
        this.activeTool = "selection";
    }
    set activeTool(toolName) {
        if (this._activeTool)
            this._activeTool.enabled = false;
        this._activeTool = this.tools[toolName];
        this._activeTool.enabled = true;
        this._api.eventDispatcher.dispatch(new CustomEvent("active-tool-changed" /* ActiveToolChanged */));
    }
    get activeTool() {
        return this._activeTool.name;
    }
}
//# sourceMappingURL=ToolManager.js.map