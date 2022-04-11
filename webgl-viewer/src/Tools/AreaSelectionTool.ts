import {ISelectionTool, MouseButton, SelectionMode} from "../common";
import {allowInput, controlsReleased, PointerInput} from "../InputHandler";
import {filter, switchMap, takeUntil, tap} from "rxjs/operators";
import {Vector2} from "three";
import {Observable, Subscription} from "rxjs";
import {IIntersection} from "../Picker/IIntersection";
import {SinglePointerTool} from "./SinglePointerTool";
import {Model, SelectableModel} from "../Model";
import {Api} from "../Api";
import {Key} from "ts-key-enum";

export class AreaSelectionTool extends SinglePointerTool implements ISelectionTool {
    static get Name(): string { return "areaSelection" };

    private _selectionRectangle: HTMLDivElement;
    private readonly _startPoint: Vector2;
    private readonly _pointBottomRight: Vector2;
    private _pointTopLeft: Vector2;
    private _dragObservable: Observable<PointerInput>;
    private _cancelObservable: Observable<KeyboardEvent>;
    private _dragHandle: Subscription;
    private _cancelHandle: Subscription;

    mode: SelectionMode = SelectionMode.Replace;
    onFinished: () => void;
    onChange: (modelId: string, ids: number[], containedOnly: boolean) => Promise<number[]>;

    get name(): string {
        return AreaSelectionTool.Name;
    }

    constructor(private _api: Api) {
        super();
        this.touchCount = 1;
        this.mouseButton = MouseButton.left;

        this._dragObservable = this._api.inputHandler.pointerDown$.pipe(
            filter(allowInput(this.observableOptions)),
            tap(event => this._downCallback(event)),
            switchMap(() =>
                this._api.inputHandler.pointerMove$.pipe(takeUntil(controlsReleased(this._api.inputHandler, this.observableOptions)))
            ),
            tap(event => this._moveCallback(event)),
            switchMap(() => this._api.inputHandler.pointerUp$),
            tap(event => this._upCallback(event))
        );

        this._cancelObservable = this._api.inputHandler.keyDown$.pipe(
            filter(e => e.code === Key.Escape),
            tap(() => this._cancel())
        );

        this._createSelectionRectangle();
        this._startPoint = new Vector2();
        this._pointBottomRight = new Vector2();
        this._pointTopLeft = new Vector2();
    }

    startAreaSelection(downEvent: PointerInput): void {
        this._downCallback(downEvent);
        if (this._dragHandle) this._dragHandle.unsubscribe();
        this._dragHandle = this._api.inputHandler.pointerMove$.pipe(
            tap(event => this._moveCallback(event)),
            switchMap(() => this._api.inputHandler.pointerUp$),
            tap(event => this._upCallback(event))
        ).subscribe();
    }

    private _cancel(): void {
        this.enabled = false;
        this._removeSelectionRectangle();
        this.onFinished();
    }

    private _createSelectionRectangle(): void {
        this._selectionRectangle = document.createElement("div");
        this._selectionRectangle.style.pointerEvents = "none";
        this._selectionRectangle.style.zIndex = "9999";
        this._selectionRectangle.style.opacity = "0.2";
        this._selectionRectangle.style.position = "fixed";
    }

    private _downCallback(event: PointerInput): void {
        this._startPoint.set(event.x, event.y);
        this._pointTopLeft.set(event.x, event.y);
        this._pointBottomRight.set(event.x, event.y);
        this._addSelectionRectangle(event);
        this._api.eventDispatcher.dragStart(this);
    }

    private _addSelectionRectangle(event: PointerInput): void {
        this._selectionRectangle.style.left = event.x + "px";
        this._selectionRectangle.style.top = event.y + "px";
        this._selectionRectangle.style.width = "0px";
        this._selectionRectangle.style.height = "0px";
        this._selectionRectangle.style.border = "1px solid #" + this._api.settingsDispatcher.settings.color.getHexString();
        this._api.inputHandler.container.appendChild(this._selectionRectangle);
    }

    private _moveCallback(event: PointerInput): void {
        this._pointBottomRight.x = Math.max(this._startPoint.x, event.x);
        this._pointBottomRight.y = Math.max(this._startPoint.y, event.y);
        this._pointTopLeft.x = Math.min(this._startPoint.x, event.x);
        this._pointTopLeft.y = Math.min(this._startPoint.y, event.y);
        this._updateSelectionRectangle();
    }

    private isContainedOnly(): boolean {
        return this._startPoint.x < this._pointBottomRight.x;
    }

    private _updateSelectionRectangle(): void {
        this._selectionRectangle.style.left = this._pointTopLeft.x + "px";
        this._selectionRectangle.style.top = this._pointTopLeft.y + "px";
        this._selectionRectangle.style.width = this._pointBottomRight.x - this._pointTopLeft.x + "px";
        this._selectionRectangle.style.height = this._pointBottomRight.y - this._pointTopLeft.y + "px";
        this._selectionRectangle.style.border = this.isContainedOnly() ?
            "2px solid #" + this._api.settingsDispatcher.settings.color.getHexString() :
            "2px dashed #" + this._api.settingsDispatcher.settings.color.getHexString();
    }

    private async _upCallback(event: PointerInput): Promise<void> {
        const intersections = await this._api.inputHandler.picker.getIntersectionFromScreenRect(this._pointTopLeft, this._pointBottomRight, this.isContainedOnly());
        this._selectFromEvent(event, intersections);
        this._cancel();
        this._api.eventDispatcher.dragEnd(this);
    }

    private _removeSelectionRectangle(): void {
        if (this._api.inputHandler.container.contains(this._selectionRectangle)) {
            this._api.inputHandler.container.removeChild(this._selectionRectangle);
        }
    }

    set enabled(enabled: boolean) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._cancelHandle.unsubscribe();
        }
        if (!enabled) return;

        this._dragHandle = this._dragObservable.subscribe();
        this._cancelHandle = this._cancelObservable.subscribe();
    }

    get enabled(): boolean {
        return !!this._dragHandle;
    }

    private _selectFromEvent(event: PointerInput, intersections: IIntersection[]): void {
        const e = event.originalEvent as MouseEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? SelectionMode.Add :
            e.altKey ? SelectionMode.Subtract : this.mode;

        this._api.selection.change(() => {
            if (mode === SelectionMode.Replace) {
                this._api.selection.clear();
                if (this.onChange) this.onChange(undefined, undefined, this.isContainedOnly());
            }

            for (const intersection of intersections) {
                const object = intersection.model as Model & SelectableModel;
                if (object && object.isSelectable)
                    this.applySelection(object, intersection.childrenIds, mode);
            }
        }, this);
    }

    protected async applySelection(model: Model & SelectableModel, ids: number[], mode: SelectionMode): Promise<void> {
        if (this.onChange) ids = await this.onChange(model.name, ids, this.isContainedOnly());

        if (mode === SelectionMode.Subtract) this._api.selection.subtract(model.name, ids, this);
        else this._api.selection.add(model.name, ids, this);
    }
}
