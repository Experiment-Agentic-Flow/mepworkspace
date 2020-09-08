import { addIntersection } from "../InputHandler";
import { delay, switchMap, takeUntil, map, mergeMap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool";
export class SelectionTool extends SinglePointerTool {
    constructor(_inputs, _selection, _eventDispatcher, _settings) {
        super();
        this._inputs = _inputs;
        this._selection = _selection;
        this._eventDispatcher = _eventDispatcher;
        this._settings = _settings;
        this.mode = "replace" /* Replace */;
        this.mouseButton = 0 /* left */;
        this._tapsObservable = _inputs.pointerDown$.pipe(switchMap(down => _inputs.pointerUp$.pipe(takeUntil(_inputs.pointerMove$.pipe(delay(150))), map(() => down), mergeMap(addIntersection(_inputs.picker)))));
        _settings.hoverHighlightEnabledSubject.subscribe(() => {
            if (this.enabled) {
                // will initialize hover highlight
                this.enabled = false;
                this.enabled = true;
            }
        });
    }
    get name() {
        return "selection";
    }
    _onSelectionTap(event) {
        const intersection = event.intersection;
        const e = event.originalEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey || e.altKey ? "addSubtract" /* AddSubtract */ : this.mode;
        if (!intersection || !intersection.object) {
            if (mode === "replace" /* Replace */) {
                this._selection.clear();
                if (this.onChange)
                    this.onChange(undefined, undefined, mode);
            }
            return;
        }
        const object = intersection.model;
        // Non-selectable object was clicked
        if (!object || !object.isSelectable)
            return;
        const modelSelection = this._selection.get(object.name);
        const selectionHit = modelSelection && modelSelection.find(id => intersection.id === id) !== undefined;
        this.applySelection(object, intersection, selectionHit, mode);
    }
    ;
    async applySelection(model, intersection, selectionHit, mode) {
        // User clicked previously selected object
        if (mode === "replace" /* Replace */ && selectionHit)
            return;
        mode = mode === "addSubtract" /* AddSubtract */ ? (selectionHit ? "subtract" /* Subtract */ : "add" /* Add */) : mode;
        let ids = intersection.childrenIds || [intersection.id];
        if (this.onChange)
            ids = await this.onChange(model.name, ids, mode);
        // If user clicked previously selected object with shift, subtract selection
        if (mode === "subtract" /* Subtract */)
            this._selection.subtract(model.name, ids);
        else if (mode === "add" /* Add */)
            this._selection.add(model.name, ids);
        else
            this._selection.setOnly(model.name, ids);
    }
    _onPickTap(event) {
        const detail = {
            screenPosition: { x: event.x, y: event.y },
            worldPosition: event.intersection ? event.intersection.point : null,
            mouseButton: event.mouseButton,
            touchCount: event.touchCount
        };
        if (event.intersection && event.intersection.model) {
            detail.modelId = event.intersection.model.name;
            detail.id = event.intersection.id;
            detail.childrenIds = event.intersection.childrenIds;
            detail.face = event.intersection.face;
        }
        this._eventDispatcher.picked(detail);
    }
    clearHover() {
        if (!this.lastHoverIntersection)
            return;
        this.lastHoverIntersection.model.setHovered(null);
        this.lastHoverIntersection = null;
    }
    _onHover(event) {
        if (event.anyMouseButtonDown || event.touchCount > 0) {
            this.clearHover();
            return;
        }
        const intersection = event.intersection;
        if (!intersection || !intersection.model) {
            this.clearHover();
            return;
        }
        if (this.lastHoverIntersection &&
            this.lastHoverIntersection.model === intersection.model &&
            this.lastHoverIntersection.id === intersection.id)
            return;
        this.clearHover();
        const model = intersection.model;
        if (model.setHovered) {
            model.setHovered(event);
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
        if (!enabled)
            return;
        if (this._settings.hoverHighlightEnabled)
            this._moveSubscription = this._inputs.pointerMove$.pipe(mergeMap(addIntersection(this._inputs.picker))).subscribe(e => this._onHover(e));
        this._tapsSubscription = this._tapsObservable.subscribe(event => {
            if (event.mouseButton === this.mouseButton || event.isTouch)
                this._onSelectionTap(event);
            // onPick must be called after onSelection because we might be picking selected object
            this._onPickTap(event);
        });
    }
    get enabled() {
        return !!this._tapsSubscription;
    }
}
//# sourceMappingURL=SelectionTool.js.map