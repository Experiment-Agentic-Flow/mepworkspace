import { ISelectionTool, SelectionMode } from "../common.js";
import { PointerInput } from "../InputHandler.js";
import { SinglePointerTool } from "./SinglePointerTool.js";
import { Model, SelectableModel } from "../Model.js";
import { Api } from "../Api.js";
export declare class AreaSelectionTool extends SinglePointerTool implements ISelectionTool {
    #private;
    static get Name(): string;
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], containedOnly: boolean) => Promise<number[]>;
    onRestart: () => void;
    get name(): string;
    constructor(api: Api);
    startAreaSelection(downEvent: PointerInput): void;
    cancel(): void;
    restart(): void;
    private _downCallback;
    private _moveCallback;
    private _upCallback;
    set enabled(enabled: boolean);
    get enabled(): boolean;
    protected applySelection(model: Model & SelectableModel, ids: number[], mode: SelectionMode): Promise<void>;
}
