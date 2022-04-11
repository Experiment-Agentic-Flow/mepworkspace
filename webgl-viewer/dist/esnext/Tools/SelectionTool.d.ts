import { ISelectionTool, SelectionMode } from "../common";
import { SinglePointerTool } from "./SinglePointerTool";
import { IIntersection } from "../Picker/IIntersection";
import { Model, SelectableModel } from "../Model";
import { Api } from "../Api";
export declare class SelectionTool extends SinglePointerTool implements ISelectionTool {
    private _api;
    static get Name(): string;
    get name(): string;
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[]) => Promise<number[]>;
    private _moveSubscription;
    private _tapsSubscription;
    private _tapsObservable;
    private _longClickSubscription;
    private _longTapObservable;
    private lastHoverIntersection;
    private _inputs;
    private _selection;
    private _settingsDispatcher;
    constructor(_api: Api);
    private _startAreaSelection;
    private _onSelectionTap;
    protected applySelection(model: Model & SelectableModel, intersection: IIntersection, mode: SelectionMode): Promise<void>;
    private clearHover;
    private _onHover;
    set enabled(enabled: boolean);
    get enabled(): boolean;
}
