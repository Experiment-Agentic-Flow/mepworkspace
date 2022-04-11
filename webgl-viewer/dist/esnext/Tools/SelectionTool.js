import { addIntersection } from "../InputHandler";
import { mergeMap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool";
import { AreaSelectionTool } from "./AreaSelectionTool";
export class SelectionTool extends SinglePointerTool {
    constructor(_api) {
        super();
        this._api = _api;
        this.mode = "replace" /* Replace */;
        this._inputs = _api.inputHandler;
        this._selection = _api.selection;
        this._settingsDispatcher = _api.settingsDispatcher;
        this.mouseButton = 0 /* left */;
        this._tapsObservable = this._inputs.createTapObservable({ button: this.mouseButton, touchCount: 1 })
            .pipe(mergeMap(addIntersection(this._inputs.picker)));
        this._settingsDispatcher.subscribe("hoverHighlightEnabled", () => {
            if (this.enabled) {
                // will initialize hover highlight
                this.enabled = false;
                this.enabled = true;
            }
        });
        this._longTapObservable = this._inputs.createLongTapObservable({ button: 0, touchCount: 1 });
        this._inputs.keyDown$.subscribe((e) => {
            if (e.code === "Escape" /* Escape */ && this.enabled)
                this._selection.clear(this);
        });
    }
    static get Name() { return "selection"; }
    ;
    get name() {
        return SelectionTool.Name;
    }
    _startAreaSelection(event) {
        this._api.toolManager.activeTool = "areaSelection";
        const areaSelectionTool = this._api.toolManager.tools.get(AreaSelectionTool);
        areaSelectionTool.startAreaSelection(event);
    }
    _onSelectionTap(event) {
        const intersection = event.intersection;
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? "addSubtract" /* AddSubtract */ : e.altKey ? "subtract" /* Subtract */ : this.mode;
        if (!intersection || !intersection.object) {
            if (mode === "replace" /* Replace */) {
                this._selection.clear();
                if (this.onChange)
                    this.onChange(undefined, undefined);
            }
            return;
        }
        const model = intersection.model;
        // Non-selectable model was clicked
        if (!model || !model.isSelectable)
            return;
        this.applySelection(model, intersection, mode);
    }
    ;
    async applySelection(model, intersection, mode) {
        let ids = intersection.childrenIds || [intersection.id];
        if (this.onChange)
            ids = await this.onChange(model.name, ids);
        const modelSelection = this._selection.get(model.modelId);
        const selectionHit = modelSelection && modelSelection.find(id => ids.includes(id)) !== undefined;
        mode = mode === "addSubtract" /* AddSubtract */ ? (selectionHit ? "subtract" /* Subtract */ : "add" /* Add */) : mode;
        // If user clicked previously selected object with shift, subtract selection
        if (mode === "subtract" /* Subtract */)
            this._selection.subtract(model.name, ids, this);
        else if (mode === "add" /* Add */)
            this._selection.add(model.name, ids, this);
        else
            this._selection.setOnly(model.name, ids, this);
    }
    clearHover() {
        if (!this.lastHoverIntersection)
            return;
        this.lastHoverIntersection.model.setHoveredFromEvent(undefined);
        this.lastHoverIntersection = null;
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
        if (this.lastHoverIntersection &&
            this.lastHoverIntersection.model === intersection.model &&
            this.lastHoverIntersection.id === intersection.id)
            return;
        const model = intersection.model;
        if (model.setHoveredFromEvent) {
            model.setHoveredFromEvent(event);
            this.lastHoverIntersection = intersection;
        }
    }
    set enabled(enabled) {
        if (this._tapsSubscription) {
            this._tapsSubscription.unsubscribe();
            this._tapsSubscription = null;
        }
        if (this._moveSubscription) {
            this._moveSubscription.unsubscribe();
            this._moveSubscription = null;
        }
        if (this._longClickSubscription) {
            this._longClickSubscription.unsubscribe();
            this._longClickSubscription = null;
        }
        if (!enabled)
            return;
        if (this._settingsDispatcher.settings.hoverHighlightEnabled)
            this._moveSubscription = this._inputs.pointerMove$.pipe(mergeMap(addIntersection(this._inputs.picker))).subscribe(e => this._onHover(e));
        this._tapsSubscription = this._tapsObservable.subscribe(e => this._onSelectionTap(e));
        this._longClickSubscription = this._longTapObservable.subscribe(event => { this._startAreaSelection(event); });
    }
    get enabled() {
        return !!this._tapsSubscription;
    }
}
//# sourceMappingURL=SelectionTool.js.map