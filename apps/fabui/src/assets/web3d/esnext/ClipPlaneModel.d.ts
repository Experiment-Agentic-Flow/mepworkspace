import { Model, SelectableModel } from "./Model.js";
import { IIntersection } from "./Picker/IIntersection.js";
import { Caster } from "./Picker/Caster.js";
import { Api } from "./Api.js";
export declare class ClipPlaneModel extends Model implements SelectableModel {
    private _api;
    static get ModelId(): string;
    readonly isSelectable = true;
    constructor(_api: Api);
    areaPick(caster: Caster): Promise<IIntersection>;
    pick(caster: Caster): Promise<IIntersection>;
    _clearSelection(): void;
    _setSelection(ids: number[]): void;
    updateBoundingBox(): void;
}
