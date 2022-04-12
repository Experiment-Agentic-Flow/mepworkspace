import { allowInput, controlsReleased } from "../InputHandler";
import { filter, switchMap, takeUntil, tap } from "rxjs/operators";
import { Vector2 } from "three";
import { SinglePointerTool } from "./SinglePointerTool";
export class AreaSelectionTool extends SinglePointerTool {
    constructor(_api) {
        super();
        this._api = _api;
        this.mode = "replace" /* Replace */;
        this.touchCount = 1;
        this.mouseButton = 0 /* left */;
        this._dragObservable = this._api.inputHandler.pointerDown$.pipe(filter(allowInput(this.observableOptions)), tap(event => this._downCallback(event)), switchMap(() => this._api.inputHandler.pointerMove$.pipe(takeUntil(controlsReleased(this._api.inputHandler, this.observableOptions)))), tap(event => this._moveCallback(event)), switchMap(() => this._api.inputHandler.pointerUp$), tap(event => this._upCallback(event)));
        this._cancelObservable = this._api.inputHandler.keyDown$.pipe(filter(e => e.code === "Escape" /* Escape */), tap(() => this._cancel()));
        this._createSelectionRectangle();
        this._startPoint = new Vector2();
        this._pointBottomRight = new Vector2();
        this._pointTopLeft = new Vector2();
    }
    static get Name() { return "areaSelection"; }
    ;
    get name() {
        return AreaSelectionTool.Name;
    }
    startAreaSelection(downEvent) {
        this._downCallback(downEvent);
        if (this._dragHandle)
            this._dragHandle.unsubscribe();
        this._dragHandle = this._api.inputHandler.pointerMove$.pipe(tap(event => this._moveCallback(event)), switchMap(() => this._api.inputHandler.pointerUp$), tap(event => this._upCallback(event))).subscribe();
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
        this._api.eventDispatcher.dragStart(this);
    }
    _addSelectionRectangle(event) {
        this._selectionRectangle.style.left = event.x + "px";
        this._selectionRectangle.style.top = event.y + "px";
        this._selectionRectangle.style.width = "0px";
        this._selectionRectangle.style.height = "0px";
        this._selectionRectangle.style.border = "1px solid #" + this._api.settingsDispatcher.settings.color.getHexString();
        this._api.inputHandler.container.appendChild(this._selectionRectangle);
    }
    _moveCallback(event) {
        this._pointBottomRight.x = Math.max(this._startPoint.x, event.x);
        this._pointBottomRight.y = Math.max(this._startPoint.y, event.y);
        this._pointTopLeft.x = Math.min(this._startPoint.x, event.x);
        this._pointTopLeft.y = Math.min(this._startPoint.y, event.y);
        this._updateSelectionRectangle();
    }
    isContainedOnly() {
        return this._startPoint.x < this._pointBottomRight.x;
    }
    _updateSelectionRectangle() {
        this._selectionRectangle.style.left = this._pointTopLeft.x + "px";
        this._selectionRectangle.style.top = this._pointTopLeft.y + "px";
        this._selectionRectangle.style.width = this._pointBottomRight.x - this._pointTopLeft.x + "px";
        this._selectionRectangle.style.height = this._pointBottomRight.y - this._pointTopLeft.y + "px";
        this._selectionRectangle.style.border = this.isContainedOnly() ?
            "2px solid #" + this._api.settingsDispatcher.settings.color.getHexString() :
            "2px dashed #" + this._api.settingsDispatcher.settings.color.getHexString();
    }
    async _upCallback(event) {
        const intersections = await this._api.inputHandler.picker.getIntersectionFromScreenRect(this._pointTopLeft, this._pointBottomRight, this.isContainedOnly());
        this._selectFromEvent(event, intersections);
        this._cancel();
        this._api.eventDispatcher.dragEnd(this);
    }
    _removeSelectionRectangle() {
        if (this._api.inputHandler.container.contains(this._selectionRectangle)) {
            this._api.inputHandler.container.removeChild(this._selectionRectangle);
        }
    }
    set enabled(enabled) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._cancelHandle.unsubscribe();
        }
        if (!enabled)
            return;
        this._dragHandle = this._dragObservable.subscribe();
        this._cancelHandle = this._cancelObservable.subscribe();
    }
    get enabled() {
        return !!this._dragHandle;
    }
    _selectFromEvent(event, intersections) {
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? "add" /* Add */ :
            e.altKey ? "subtract" /* Subtract */ : this.mode;
        this._api.selection.change(() => {
            if (mode === "replace" /* Replace */) {
                this._api.selection.clear();
                if (this.onChange)
                    this.onChange(undefined, undefined, this.isContainedOnly());
            }
            for (const intersection of intersections) {
                const object = intersection.model;
                if (object && object.isSelectable)
                    this.applySelection(object, intersection.childrenIds, mode);
            }
        }, this);
    }
    async applySelection(model, ids, mode) {
        if (this.onChange)
            ids = await this.onChange(model.name, ids, this.isContainedOnly());
        if (mode === "subtract" /* Subtract */)
            this._api.selection.subtract(model.name, ids, this);
        else
            this._api.selection.add(model.name, ids, this);
    }
}
//# sourceMappingURL=AreaSelectionTool.js.map