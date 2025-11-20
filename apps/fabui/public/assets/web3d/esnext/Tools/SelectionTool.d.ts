import { ISelectionTool, SelectionMode } from "../common.js";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { IIntersection } from "../Picker/IIntersection.js";
import { Model, SelectableModel } from "../Model.js";
import { Api } from "../Api.js";
export declare class SelectionTool extends SinglePointerTool implements ISelectionTool {
    #private;
    private _api;
    static get Name(): string;
    get name(): string;
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[]) => Promise<number[]>;
    constructor(_api: Api);
    private getModeFromMouseEvent;
    private _startAreaSelection;
    private _onSelectionTap;
    protected applySelection(model: Model & SelectableModel, intersection: IIntersection, mode: SelectionMode): Promise<void>;
    private clearHover;
    private _onHover;
    set enabled(enabled: boolean);
    get enabled(): boolean;
}
