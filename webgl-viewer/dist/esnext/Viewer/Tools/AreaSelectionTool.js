import { allowInput, controlsReleased, isInteractive } from "../InputHandler";
import { filter, switchMap, takeUntil, tap } from "rxjs/operators";
import { Vector2 } from "three";
import { SinglePointerTool } from "./SinglePointerTool";
import { colorToThreeJS } from "../Helpers/Utils";
export class AreaSelectionTool extends SinglePointerTool {
    constructor(_inputs, _selection, _settings, _tools) {
        super();
        this._inputs = _inputs;
        this._selection = _selection;
        this._settings = _settings;
        this._tools = _tools;
        this._conflictingTools = [];
        this.mode = "replace" /* Replace */;
        this.touchCount = 1;
        this.mouseButton = 0 /* left */;
        this._dragBehavior = _inputs.pointerDown$.pipe(filter(event => !isInteractive(event)), filter(allowInput(this.mouseButton, this.touchCount)), tap(event => this._downCallback(event)), switchMap(() => _inputs.pointerMove$.pipe(takeUntil(controlsReleased(_inputs, this.mouseButton, this.touchCount)))), tap(event => this._moveCallback(event)), switchMap(() => _inputs.pointerUp$), tap(event => this._upCallback(event)));
        this._cancelBehavior = this._inputs.keyDown$.pipe(filter(e => e.key === "Escape"), tap(() => this._cancel()));
        this._createSelectionRectangle();
        this._startPoint = new Vector2();
        this._pointBottomRight = new Vector2();
        this._pointTopLeft = new Vector2();
    }
    get name() {
        return "areaSelection";
    }
    _cancel() {
        this.enabled = false;
        this._removeSelectionRectangle();
        this.onFinished();
    }
    _createSelectionRectangle() {
        this._selectionRectangle = document.createElement("div");
        this._selectionRectangle.style.pointerEvents = "none";
        this._selectionRectangle.style.zIndex = "9999";
        this._selectionRectangle.style.opacity = "0.2";
        this._selectionRectangle.style.position = "fixed";
    }
    _downCallback(event) {
        this._startPoint.set(event.x, event.y);
        this._pointTopLeft.set(event.x, event.y);
        this._pointBottomRight.set(event.x, event.y);
        this._addSelectionRectangle(event);
    }
    _addSelectionRectangle(event) {
        this._selectionRectangle.style.left = event.x + "px";
        this._selectionRectangle.style.top = event.y + "px";
        this._selectionRectangle.style.width = "0px";
        this._selectionRectangle.style.height = "0px";
        this._selectionRectangle.style.border = "1px solid #" + colorToThreeJS(this._settings.color).getHexString();
        this._inputs.container.appendChild(this._selectionRectangle);
    }
    _moveCallback(event) {
        this._pointBottomRight.x = Math.max(this._startPoint.x, event.x);
        this._pointBottomRight.y = Math.max(this._startPoint.y, event.y);
        this._pointTopLeft.x = Math.min(this._startPoint.x, event.x);
        this._pointTopLeft.y = Math.min(this._startPoint.y, event.y);
        this._updateSelectionRectangle();
    }
    _updateSelectionRectangle() {
        this._selectionRectangle.style.left = this._pointTopLeft.x + "px";
        this._selectionRectangle.style.top = this._pointTopLeft.y + "px";
        this._selectionRectangle.style.width = this._pointBottomRight.x - this._pointTopLeft.x + "px";
        this._selectionRectangle.style.height = this._pointBottomRight.y - this._pointTopLeft.y + "px";
    }
    async _upCallback(event) {
        const intersections = await this._inputs.picker.getIntersectionFromScreenRect(this._pointTopLeft, this._pointBottomRight);
        this._selectFromEvent(event, intersections);
        this._cancel();
    }
    _removeSelectionRectangle() {
        if (this._inputs.container.contains(this._selectionRectangle)) {
            this._inputs.container.removeChild(this._selectionRectangle);
        }
    }
    _disableConflictingTools() {
        for (const toolName in this._tools) {
            if (!this._tools.hasOwnProperty(toolName))
                continue;
            const tool = this._tools[toolName];
            if (tool.mouseButton === undefined || tool.touchCount === undefined || tool === this)
                continue;
            // disable conflicting tools
            if (tool.enabled && (tool.mouseButton === this.mouseButton || tool.touchCount === this.touchCount)) {
                tool.enabled = false;
                this._conflictingTools.push(tool);
            }
        }
    }
    _enableConflictingTools() {
        for (const tool of this._conflictingTools)
            tool.enabled = true;
        this._conflictingTools = [];
    }
    set enabled(enabled) {
        if (enabled)
            this._disableConflictingTools();
        else
            this._enableConflictingTools();
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._cancelHandle.unsubscribe();
        }
        if (!enabled)
            return;
        this._dragHandle = this._dragBehavior.subscribe();
        this._cancelHandle = this._cancelBehavior.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
    _selectFromEvent(event, intersections) {
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? "add" /* Add */ :
            e.altKey ? "subtract" /* Subtract */ : this.mode;
        if (mode === "replace" /* Replace */) {
            this._selection.clear();
            if (this.onChange)
                this.onChange(undefined, undefined, mode);
        }
        for (const intersection of intersections) {
            const object = intersection.model;
            if (object && object.isSelectable)
                this.applySelection(object, intersection.childrenIds, mode);
        }
    }
    async applySelection(model, ids, mode) {
        if (this.onChange)
            ids = await this.onChange(model.name, ids, mode);
        if (mode === "subtract" /* Subtract */)
            this._selection.subtract(model.name, ids);
        else
            this._selection.add(model.name, ids);
    }
}
//# sourceMappingURL=AreaSelectionTool.js.map