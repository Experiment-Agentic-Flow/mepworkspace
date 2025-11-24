import { addIntersection } from "../InputHandler.js";
import { filter, mergeMap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Key } from "ts-key-enum";
import { AreaSelectionTool } from "./AreaSelectionTool.js";
export class SelectionTool extends SinglePointerTool {
    _api;
    static get Name() { return "selection"; }
    get name() {
        return SelectionTool.Name;
    }
    mode = "replace" /* SelectionMode.Replace */;
    onChange;
    #moveSubscription;
    #tapsSubscription;
    #tapsObservable;
    #longClickSubscription;
    #longTapObservable;
    #lastHoverIntersection;
    #inputs;
    #selection;
    #settingsDispatcher;
    constructor(_api) {
        super();
        this._api = _api;
        this.#inputs = _api.inputHandler;
        this.#selection = _api.selection;
        this.#settingsDispatcher = _api.settingsDispatcher;
        this.mouseButton = 0 /* MouseButton.left */;
        this.#tapsObservable = this.#inputs.createTapObservable({ button: this.mouseButton, touchCount: 1 })
            .pipe(filter(this.#stickyElementEventListenerCallback), mergeMap(addIntersection(this.#inputs.picker)));
        this.#settingsDispatcher.subscribe("hoverHighlightEnabled", () => {
            if (this.enabled) {
                // will initialize hover highlight
                this.enabled = false;
                this.enabled = true;
            }
        });
        this.#longTapObservable = this.#inputs.createLongTapObservable({ button: this.mouseButton, touchCount: this.touchCount });
        this.#inputs.keyDown$.subscribe((e) => {
            if (e.code === Key.Escape && this.enabled)
                this.#selection.clear(this);
        });
    }
    #stickyElementEventListenerCallback = (e) => {
        if (!e.originalEvent2.target)
            return true;
        const stickyElement = this._api.htmlElementPositioner.getElement(e.originalEvent2.target);
        if (!stickyElement || !stickyElement.isSelectable)
            return true;
        const modelId = stickyElement.modelId;
        if (!modelId)
            return true;
        const objectId = stickyElement.objectId;
        if (!objectId)
            return true;
        let mode = this.getModeFromMouseEvent(e.originalEvent);
        const modelSelection = this.#selection.get(modelId);
        const selectionHit = modelSelection && modelSelection.includes(objectId);
        mode = mode === "addSubtract" /* SelectionMode.AddSubtract */ ? (selectionHit ? "subtract" /* SelectionMode.Subtract */ : "add" /* SelectionMode.Add */) : mode;
        if (mode === "subtract" /* SelectionMode.Subtract */)
            this.#selection.subtract(modelId, [objectId], this);
        else if (mode === "add" /* SelectionMode.Add */)
            this.#selection.add(modelId, [objectId], this);
        else
            this.#selection.setOnly(modelId, [objectId], this);
        return false;
    };
    getModeFromMouseEvent(e) {
        return e.shiftKey || e.ctrlKey || e.metaKey ? "addSubtract" /* SelectionMode.AddSubtract */ : e.altKey ? "subtract" /* SelectionMode.Subtract */ : this.mode;
    }
    _startAreaSelection(event) {
        this._api.toolManager.activeTool = "areaSelection";
        const areaSelectionTool = this._api.toolManager.tools.get(AreaSelectionTool);
        areaSelectionTool.onRestart = () => {
            areaSelectionTool.onRestart = undefined;
            this._api.toolManager.activateDefaultTool();
        };
        areaSelectionTool.startAreaSelection(event);
    }
    _onSelectionTap(event) {
        const intersection = event.intersection;
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? "addSubtract" /* SelectionMode.AddSubtract */ : e.altKey ? "subtract" /* SelectionMode.Subtract */ : this.mode;
        const clear = () => {
            if (mode === "replace" /* SelectionMode.Replace */) {
                this.#selection.clear();
                if (this.onChange)
                    this.onChange(undefined, undefined);
            }
        };
        if (!intersection || !intersection.object) {
            clear();
            return;
        }
        const model = intersection.model;
        // Non-selectable model was clicked
        if (!model || !model.isSelectable) {
            clear();
            return;
        }
        this.applySelection(model, intersection, mode);
    }
    async applySelection(model, intersection, mode) {
        let ids = intersection.childrenIds || [intersection.id];
        if (this.onChange)
            ids = await this.onChange(model.modelId, ids);
        const modelSelection = this.#selection.get(model.modelId);
        const selectionHit = modelSelection && modelSelection.find(id => ids.includes(id)) !== undefined;
        mode = mode === "addSubtract" /* SelectionMode.AddSubtract */ ? (selectionHit ? "subtract" /* SelectionMode.Subtract */ : "add" /* SelectionMode.Add */) : mode;
        // If user clicked previously selected object with shift, subtract selection
        if (mode === "subtract" /* SelectionMode.Subtract */)
            this.#selection.subtract(model.modelId, ids, this);
        else if (mode === "add" /* SelectionMode.Add */)
            this.#selection.add(model.modelId, ids, this);
        else
            this.#selection.setOnly(model.modelId, ids, this);
    }
    clearHover() {
        if (!this.#lastHoverIntersection)
            return;
        this.#lastHoverIntersection.model.setHoveredFromEvent(undefined);
        this.#lastHoverIntersection = null;
    }
    async _onHover(event) {
        if (event.anyMouseButtonDown || event.touchCount > 0) {
            this.clearHover();
            return;
        }
        const intersection = event.intersection;
        if (!intersection || !intersection.model) {
            this.clearHover();
            return;
        }
        if (this.onChange)
            intersection.id = (await this.onChange(intersection.model.modelId, [intersection.id]))[0];
        if (this.#lastHoverIntersection &&
            this.#lastHoverIntersection.model === intersection.model &&
            this.#lastHoverIntersection.id === intersection.id)
            return;
        const model = intersection.model;
        if (model.setHoveredFromEvent) {
            model.setHoveredFromEvent(event);
            this.#lastHoverIntersection = intersection;
        }
    }
    set enabled(enabled) {
        if (this.#tapsSubscription) {
            this.#tapsSubscription.unsubscribe();
            this.#tapsSubscription = null;
        }
        if (this.#moveSubscription) {
            this.#moveSubscription.unsubscribe();
            this.#moveSubscription = null;
        }
        if (this.#longClickSubscription) {
            this.#longClickSubscription.unsubscribe();
            this.#longClickSubscription = null;
        }
        if (!enabled)
            return;
        if (this.#settingsDispatcher.settings.hoverHighlightEnabled)
            this.#moveSubscription = this.#inputs.pointerMove$.pipe(mergeMap(addIntersection(this.#inputs.picker))).subscribe(e => this._onHover(e));
        this.#tapsSubscription = this.#tapsObservable.subscribe(e => this._onSelectionTap(e));
        this.#longClickSubscription = this.#longTapObservable.subscribe(event => { this._startAreaSelection(event); });
    }
    get enabled() {
        return !!this.#tapsSubscription;
    }
}
//# sourceMappingURL=SelectionTool.js.map