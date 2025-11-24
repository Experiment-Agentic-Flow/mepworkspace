import { switchMap, tap } from "rxjs/operators";
import { Vector2 } from "three";
import { SinglePointerTool } from "./SinglePointerTool.js";
export class AreaSelectionTool extends SinglePointerTool {
    static get Name() { return "areaSelection"; }
    #selectionRectangle;
    #startPoint;
    #pointBottomRight;
    #pointTopLeft;
    #dragObservable;
    #dragHandle;
    #api;
    mode = "replace" /* SelectionMode.Replace */;
    onChange;
    onRestart;
    get name() {
        return AreaSelectionTool.Name;
    }
    constructor(api) {
        super();
        this.#api = api;
        this.touchCount = 1;
        this.mouseButton = 0 /* MouseButton.left */;
        this.#dragObservable = api.inputHandler.createDragObservable(this.observableOptions, event => this._downCallback(event), event => this._moveCallback(event), event => this._upCallback(event));
        this.#createSelectionRectangle();
        this.#startPoint = new Vector2();
        this.#pointBottomRight = new Vector2();
        this.#pointTopLeft = new Vector2();
    }
    startAreaSelection(downEvent) {
        this._downCallback(downEvent);
        if (this.#dragHandle)
            this.#dragHandle.unsubscribe();
        this.#dragHandle = this.#api.inputHandler.pointerMove$.pipe(tap(event => this._moveCallback(event)), switchMap(() => this.#api.inputHandler.pointerUp$), tap(event => this._upCallback(event))).subscribe();
    }
    cancel() {
        this.enabled = false;
        this.#removeSelectionRectangle();
        super.cancel();
    }
    restart() {
        if (this.onRestart)
            this.onRestart();
        else
            super.restart();
    }
    #createSelectionRectangle() {
        this.#selectionRectangle = document.createElement("div");
        this.#selectionRectangle.style.pointerEvents = "none";
        this.#selectionRectangle.style.zIndex = "9999";
        this.#selectionRectangle.style.opacity = "0.2";
        this.#selectionRectangle.style.position = "fixed";
    }
    async _downCallback(event) {
        this.#startPoint.set(event.x, event.y);
        this.#pointTopLeft.set(event.x, event.y);
        this.#pointBottomRight.set(event.x, event.y);
        this.#addSelectionRectangle(event);
        this.#api.eventDispatcher.dragStart(this);
        return event;
    }
    #addSelectionRectangle(event) {
        this.#selectionRectangle.style.left = event.x + "px";
        this.#selectionRectangle.style.top = event.y + "px";
        this.#selectionRectangle.style.width = "0px";
        this.#selectionRectangle.style.height = "0px";
        this.#selectionRectangle.style.border = "1px solid #" + this.#api.settingsDispatcher.settings.color.getHexString();
        this.#api.inputHandler.container.appendChild(this.#selectionRectangle);
    }
    async _moveCallback(event) {
        this.#pointBottomRight.x = Math.max(this.#startPoint.x, event.x);
        this.#pointBottomRight.y = Math.max(this.#startPoint.y, event.y);
        this.#pointTopLeft.x = Math.min(this.#startPoint.x, event.x);
        this.#pointTopLeft.y = Math.min(this.#startPoint.y, event.y);
        this.#updateSelectionRectangle();
    }
    #isContainedOnly() {
        return this.#startPoint.x < this.#pointBottomRight.x;
    }
    #updateSelectionRectangle() {
        this.#selectionRectangle.style.left = this.#pointTopLeft.x + "px";
        this.#selectionRectangle.style.top = this.#pointTopLeft.y + "px";
        this.#selectionRectangle.style.width = this.#pointBottomRight.x - this.#pointTopLeft.x + "px";
        this.#selectionRectangle.style.height = this.#pointBottomRight.y - this.#pointTopLeft.y + "px";
        this.#selectionRectangle.style.border = this.#isContainedOnly() ?
            "2px solid #" + this.#api.settingsDispatcher.settings.color.getHexString() :
            "2px dashed #" + this.#api.settingsDispatcher.settings.color.getHexString();
    }
    async _upCallback(event) {
        if (!this.#pointTopLeft.equals(this.#pointBottomRight)) {
            const intersections = await this.#api.inputHandler.picker.getIntersectionFromScreenRect(this.#pointTopLeft, this.#pointBottomRight, this.#isContainedOnly());
            this.#selectFromEvent(event, intersections);
            this.#removeSelectionRectangle();
        }
        this.restart();
        this.#api.eventDispatcher.dragEnd(this);
    }
    #removeSelectionRectangle() {
        if (this.#api.inputHandler.container.contains(this.#selectionRectangle)) {
            this.#api.inputHandler.container.removeChild(this.#selectionRectangle);
        }
    }
    set enabled(enabled) {
        if (this.#dragHandle) {
            this.#dragHandle.unsubscribe();
            this.#dragHandle = null;
        }
        if (!enabled)
            return;
        this.#dragHandle = this.#dragObservable.subscribe();
    }
    get enabled() {
        return !!this.#dragHandle;
    }
    #selectFromEvent(event, intersections) {
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? "add" /* SelectionMode.Add */ :
            e.altKey ? "subtract" /* SelectionMode.Subtract */ : this.mode;
        this.#api.selection.change(() => {
            if (mode === "replace" /* SelectionMode.Replace */) {
                this.#api.selection.clear();
                if (this.onChange)
                    this.onChange(undefined, undefined, this.#isContainedOnly());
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
            ids = await this.onChange(model.modelId, ids, this.#isContainedOnly());
        if (mode === "subtract" /* SelectionMode.Subtract */)
            this.#api.selection.subtract(model.modelId, ids, this);
        else
            this.#api.selection.add(model.modelId, ids, this);
    }
}
//# sourceMappingURL=AreaSelectionTool.js.map