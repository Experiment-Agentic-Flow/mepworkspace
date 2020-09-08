import { addIntersection, InputHandler, PointerInput } from "../InputHandler";
import * as interfaces from "../../interfaces";
import { MouseButton, PickEventDetail, SelectionMode, SelectionTool as ISelectionTool } from "../../interfaces";
import { Selection } from "../Selection";
import { Observable, Subscription } from "rxjs";
import { EventDispatcher } from "../EventDispatcher";
import { delay, switchMap, takeUntil, map, mergeMap, tap } from "rxjs/operators";
import { SinglePointerTool } from "./SinglePointerTool";
import { IIntersection } from "../Picker/IIntersection";
import { Settings } from "../Settings";
import { HoverableModel, Model, SelectableModel } from "../Model";

export class SelectionTool extends SinglePointerTool implements ISelectionTool {

    get name(): interfaces.ToolName {
        return "selection";
    }

    mode: SelectionMode = SelectionMode.Replace;
    onChange: (modelId: string, ids: number[], mode: SelectionMode) => Promise<number[]>;

    private _moveSubscription: Subscription;
    private _tapsSubscription: Subscription;
    private _tapsObservable: Observable<PointerInput>;
    private lastHoverIntersection: IIntersection;

    constructor(
        private _inputs: InputHandler,
        protected _selection: Selection,
        private _eventDispatcher: EventDispatcher,
        private _settings: Settings
    ) {
        super();
        this.mouseButton = MouseButton.left;

        this._tapsObservable = _inputs.pointerDown$.pipe(
            switchMap(down =>
                _inputs.pointerUp$.pipe(
                    takeUntil(_inputs.pointerMove$.pipe(delay(150))),
                    map(() => down),
                    mergeMap(addIntersection(_inputs.picker)),
                )
            )
        );
        _settings.hoverHighlightEnabledSubject.subscribe(() => {
            if (this.enabled) {
                // will initialize hover highlight
                this.enabled = false;
                this.enabled = true;
            }
        })
    }

    private _onSelectionTap(event: PointerInput): void {
        const intersection = event.intersection;
        const e = event.originalEvent as MouseEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey || e.altKey ? SelectionMode.AddSubtract : this.mode;

        if (!intersection || !intersection.object) {
            if (mode === SelectionMode.Replace) {
                this._selection.clear();
                if (this.onChange) this.onChange(undefined, undefined, mode);
            }
            return;
        }

        const object = intersection.model as Model & SelectableModel;
        // Non-selectable object was clicked
        if (!object || !object.isSelectable)
            return;

        const modelSelection = this._selection.get(object.name);
        const selectionHit = modelSelection && modelSelection.find(id => intersection.id === id) !== undefined;

        this.applySelection(object, intersection, selectionHit, mode);
    };

    protected async applySelection(model: Model & SelectableModel, intersection: IIntersection, selectionHit: boolean, mode: SelectionMode): Promise<void> {
        // User clicked previously selected object
        if (mode === SelectionMode.Replace && selectionHit)
            return;

        mode = mode === SelectionMode.AddSubtract ? (selectionHit ? SelectionMode.Subtract : SelectionMode.Add) : mode;
        let ids = intersection.childrenIds || [intersection.id];

        if (this.onChange) ids = await this.onChange(model.name, ids, mode);

        // If user clicked previously selected object with shift, subtract selection
        if (mode === SelectionMode.Subtract)
            this._selection.subtract(model.name, ids);
        else if (mode === SelectionMode.Add) this._selection.add(model.name, ids);
        else this._selection.setOnly(model.name, ids);
    }

    private _onPickTap(event: PointerInput): void {
        const detail: PickEventDetail = {
            screenPosition: { x: event.x, y: event.y } as interfaces.Vector2,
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

    private clearHover(): void {
        if (!this.lastHoverIntersection) return;

        (this.lastHoverIntersection.model as Model & HoverableModel).setHovered(null);
        this.lastHoverIntersection = null;
    }

    private _onHover(event: PointerInput): void {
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
            this.lastHoverIntersection.id === intersection.id) return;

        this.clearHover();
        const model = intersection.model as Model & HoverableModel;
        if (model.setHovered) {
            model.setHovered(event);
            this.lastHoverIntersection = intersection;
        }
    }

    set enabled(enabled: boolean) {
        if (this._tapsSubscription) {
            this._tapsSubscription.unsubscribe();
            this._tapsSubscription = null;
        }
        if (this._moveSubscription) {
            this._moveSubscription.unsubscribe();
            this._moveSubscription = null;
        }
        if (!enabled) return;

        if (this._settings.hoverHighlightEnabled)
            this._moveSubscription = this._inputs.pointerMove$.pipe(mergeMap(addIntersection(this._inputs.picker))).subscribe(e => this._onHover(e));
        this._tapsSubscription = this._tapsObservable.subscribe(event => {
            if (event.mouseButton === this.mouseButton || event.isTouch) this._onSelectionTap(event);
            // onPick must be called after onSelection because we might be picking selected object
            this._onPickTap(event);
        });
    }

    get enabled(): boolean {
        return !!this._tapsSubscription;
    }
}
