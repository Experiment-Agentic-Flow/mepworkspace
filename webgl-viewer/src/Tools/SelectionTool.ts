import {addIntersection, InputHandler, PointerInput} from "../InputHandler";
import {ISelectionTool, MouseButton, SelectionMode, Settings} from "../common";
import {Selection} from "../Selection";
import {Observable, Subscription} from "rxjs";
import {mergeMap} from "rxjs/operators";
import {SinglePointerTool} from "./SinglePointerTool";
import {IIntersection} from "../Picker/IIntersection";
import {HoverableModel, Model, SelectableModel} from "../Model";
import {Key} from "ts-key-enum";
import {Api} from "../Api";
import {AreaSelectionTool} from "./AreaSelectionTool";
import {SettingsDispatcher} from "../SettingsDispatcher";

export class SelectionTool extends SinglePointerTool implements ISelectionTool {
    static get Name(): string { return "selection" };

    get name(): string {
        return SelectionTool.Name;
    }

    mode: SelectionMode = SelectionMode.Replace;
    onChange: (modelId: string, ids: number[]) => Promise<number[]>;

    private _moveSubscription: Subscription;
    private _tapsSubscription: Subscription;
    private _tapsObservable: Observable<PointerInput>;
    private _longClickSubscription: Subscription;
    private _longTapObservable: Observable<PointerInput>;
    private lastHoverIntersection: IIntersection;
    private _inputs: InputHandler;
    private _selection: Selection;
    private _settingsDispatcher: SettingsDispatcher<Settings>;

    constructor(private _api: Api) {
        super();
        this._inputs = _api.inputHandler;
        this._selection = _api.selection;
        this._settingsDispatcher = _api.settingsDispatcher;
        this.mouseButton = MouseButton.left;

        this._tapsObservable = this._inputs.createTapObservable({button: this.mouseButton, touchCount: 1})
            .pipe(mergeMap(addIntersection(this._inputs.picker)))

            this._settingsDispatcher.subscribe("hoverHighlightEnabled", () => {
            if (this.enabled) {
                // will initialize hover highlight
                this.enabled = false;
                this.enabled = true;
            }
        });

        this._longTapObservable = this._inputs.createLongTapObservable({button: 0, touchCount: 1});

        this._inputs.keyDown$.subscribe((e) => {
            if (e.code === Key.Escape && this.enabled) this._selection.clear(this);
        });
    }

    private _startAreaSelection(event: PointerInput): void {
        this._api.toolManager.activeTool = "areaSelection";
        const areaSelectionTool = this._api.toolManager.tools.get(AreaSelectionTool);
        areaSelectionTool.startAreaSelection(event);
    }

    private _onSelectionTap(event: PointerInput): void {
        const intersection = event.intersection;
        const e = event.originalEvent as MouseEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? SelectionMode.AddSubtract : e.altKey ? SelectionMode.Subtract : this.mode;

        if (!intersection || !intersection.object) {
            if (mode === SelectionMode.Replace) {
                this._selection.clear();
                if (this.onChange) this.onChange(undefined, undefined);
            }
            return;
        }

        const model = intersection.model as Model & SelectableModel;
        // Non-selectable model was clicked
        if (!model || !model.isSelectable)
            return;

        this.applySelection(model, intersection, mode);
    };

    protected async applySelection(model: Model & SelectableModel, intersection: IIntersection, mode: SelectionMode): Promise<void> {
        let ids = intersection.childrenIds || [intersection.id];
        if (this.onChange) ids = await this.onChange(model.name, ids);

        const modelSelection = this._selection.get(model.modelId);
        const selectionHit = modelSelection && modelSelection.find(id => ids.includes(id)) !== undefined;

        mode = mode === SelectionMode.AddSubtract ? (selectionHit ? SelectionMode.Subtract : SelectionMode.Add) : mode;

        // If user clicked previously selected object with shift, subtract selection
        if (mode === SelectionMode.Subtract)
            this._selection.subtract(model.name, ids, this);
        else if (mode === SelectionMode.Add) this._selection.add(model.name, ids, this);
        else this._selection.setOnly(model.name, ids, this);
    }

    private clearHover(): void {
        if (!this.lastHoverIntersection) return;

        (this.lastHoverIntersection.model as Model & HoverableModel).setHoveredFromEvent(undefined);
        this.lastHoverIntersection = null;
    }

    private async _onHover(event: PointerInput): Promise<void> {
        if (event.anyMouseButtonDown || event.touchCount > 0) {
            this.clearHover();
            return;
        }

        const intersection = event.intersection;
        if (!intersection || !intersection.model) {
            this.clearHover();
            return;
        }

        if (this.onChange) intersection.id = (await this.onChange(intersection.model.modelId, [intersection.id]))[0];

        if (this.lastHoverIntersection &&
            this.lastHoverIntersection.model === intersection.model &&
            this.lastHoverIntersection.id === intersection.id) return;

        const model = intersection.model as Model & HoverableModel;
        if (model.setHoveredFromEvent) {
            model.setHoveredFromEvent(event);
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
        if (this._longClickSubscription) {
            this._longClickSubscription.unsubscribe();
            this._longClickSubscription = null;
        }
        if (!enabled) return;

        if (this._settingsDispatcher.settings.hoverHighlightEnabled)
            this._moveSubscription = this._inputs.pointerMove$.pipe(mergeMap(addIntersection(this._inputs.picker))).subscribe(e => this._onHover(e));
        this._tapsSubscription = this._tapsObservable.subscribe(e => this._onSelectionTap(e));

        this._longClickSubscription = this._longTapObservable.subscribe(event => { this._startAreaSelection(event); });
    }

    get enabled(): boolean {
        return !!this._tapsSubscription;
    }
}
