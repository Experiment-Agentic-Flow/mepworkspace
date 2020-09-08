import * as interfaces from "../../interfaces";
import { MouseButton, SelectionMode, SelectionTool, Settings, Tool } from "../../interfaces";
import { allowInput, controlsReleased, InputHandler, isInteractive, PointerInput } from "../InputHandler";
import { filter, switchMap, takeUntil, tap } from "rxjs/operators";
import { Vector2 } from "three";
import { Observable, Subscription } from "rxjs";
import { IIntersection } from "../Picker/IIntersection";
import { Selection } from "../Selection";
import { SinglePointerTool } from "./SinglePointerTool";
import { colorToThreeJS } from "../Helpers/Utils";
import { ApiContainer } from "../ApiContainer";
import { Model, SelectableModel } from "../Model";

export class AreaSelectionTool extends SinglePointerTool implements SelectionTool {
    private _selectionRectangle: HTMLDivElement;
    private readonly _startPoint: Vector2;
    private readonly _pointBottomRight: Vector2;
    private _pointTopLeft: Vector2;
    private _dragBehavior: Observable<PointerInput>;
    private _cancelBehavior: Observable<KeyboardEvent>;
    private _dragHandle: Subscription;
    private _cancelHandle: Subscription;
    private _conflictingTools: Tool[] = [];

    mode: SelectionMode = SelectionMode.Replace;
    onFinished: () => void;
    onChange: (modelId: string, ids: number[], mode: SelectionMode) => Promise<number[]>;

    get name(): interfaces.ToolName {
        return "areaSelection";
    }

    constructor(
        private _inputs: InputHandler,
        protected _selection: Selection,
        private _settings: Settings,
        private _tools: ApiContainer<Tool>
    ) {
        super();
        this.touchCount = 1;
        this.mouseButton = MouseButton.left;

        this._dragBehavior = _inputs.pointerDown$.pipe(
            filter(event => !isInteractive(event)),
            filter(allowInput(this.mouseButton, this.touchCount)),
            tap(event => this._downCallback(event)),
            switchMap(() =>
                _inputs.pointerMove$.pipe(takeUntil(controlsReleased(_inputs, this.mouseButton, this.touchCount)))
            ),
            tap(event => this._moveCallback(event)),
            switchMap(() => _inputs.pointerUp$),
            tap(event => this._upCallback(event))
        );

        this._cancelBehavior = this._inputs.keyDown$.pipe(
            filter(e => e.key === "Escape"),
            tap(() => this._cancel())
        );

        this._createSelectionRectangle();
        this._startPoint = new Vector2();
        this._pointBottomRight = new Vector2();
        this._pointTopLeft = new Vector2();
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
    }

    private _addSelectionRectangle(event: PointerInput): void {
        this._selectionRectangle.style.left = event.x + "px";
        this._selectionRectangle.style.top = event.y + "px";
        this._selectionRectangle.style.width = "0px";
        this._selectionRectangle.style.height = "0px";
        this._selectionRectangle.style.border = "1px solid #" + colorToThreeJS(this._settings.color).getHexString();
        this._inputs.container.appendChild(this._selectionRectangle);
    }

    private _moveCallback(event: PointerInput): void {
        this._pointBottomRight.x = Math.max(this._startPoint.x, event.x);
        this._pointBottomRight.y = Math.max(this._startPoint.y, event.y);
        this._pointTopLeft.x = Math.min(this._startPoint.x, event.x);
        this._pointTopLeft.y = Math.min(this._startPoint.y, event.y);
        this._updateSelectionRectangle();
    }

    private _updateSelectionRectangle(): void {
        this._selectionRectangle.style.left = this._pointTopLeft.x + "px";
        this._selectionRectangle.style.top = this._pointTopLeft.y + "px";
        this._selectionRectangle.style.width = this._pointBottomRight.x - this._pointTopLeft.x + "px";
        this._selectionRectangle.style.height = this._pointBottomRight.y - this._pointTopLeft.y + "px";
    }

    private async _upCallback(event: PointerInput): Promise<void> {
        const intersections = await this._inputs.picker.getIntersectionFromScreenRect(this._pointTopLeft, this._pointBottomRight);
        this._selectFromEvent(event, intersections);
        this._cancel();
    }

    private _removeSelectionRectangle(): void {
        if (this._inputs.container.contains(this._selectionRectangle)) {
            this._inputs.container.removeChild(this._selectionRectangle);
        }
    }

    private _disableConflictingTools(): void {
        for (const toolName in this._tools) {
            if (!this._tools.hasOwnProperty(toolName)) continue;
            const tool = this._tools[toolName] as SinglePointerTool;
            if (tool.mouseButton === undefined || tool.touchCount === undefined || tool === this) continue;

            // disable conflicting tools
            if (tool.enabled && (tool.mouseButton === this.mouseButton || tool.touchCount === this.touchCount)) {
                tool.enabled = false;
                this._conflictingTools.push(tool);
            }
        }
    }

    private _enableConflictingTools(): void {
        for (const tool of this._conflictingTools)
            tool.enabled = true;
        this._conflictingTools = [];
    }

    set enabled(enabled: boolean) {
        if (enabled) this._disableConflictingTools();
        else this._enableConflictingTools();

        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
            this._cancelHandle.unsubscribe();
        }
        if (!enabled) return;

        this._dragHandle = this._dragBehavior.subscribe();
        this._cancelHandle = this._cancelBehavior.subscribe();
    }

    get enabled(): boolean {
        return !!this._dragHandle;
    }

    private _selectFromEvent(event: PointerInput, intersections: IIntersection[]): void {
        const e = event.originalEvent as MouseEvent;
        const mode = e.shiftKey || e.ctrlKey || e.metaKey ? SelectionMode.Add :
            e.altKey ? SelectionMode.Subtract : this.mode;
        if (mode === SelectionMode.Replace) {
            this._selection.clear();
            if (this.onChange) this.onChange(undefined, undefined, mode);
        }

        for (const intersection of intersections) {
            const object = intersection.model as Model & SelectableModel;
            if (object && object.isSelectable)
                this.applySelection(object, intersection.childrenIds, mode);
        }
    }

    protected async applySelection(model: Model & SelectableModel, ids: number[], mode: SelectionMode): Promise<void> {
        if (this.onChange) ids = await this.onChange(model.name, ids, mode);

        if (mode === SelectionMode.Subtract) this._selection.subtract(model.name, ids);
        else this._selection.add(model.name, ids);
    }
}
