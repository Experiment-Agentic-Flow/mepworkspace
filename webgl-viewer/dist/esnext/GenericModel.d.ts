import { Model, SelectableModel, SnappedPickableModel } from "./Model";
import { Caster } from "./Picker/Caster";
import { IIntersection } from "./Picker/IIntersection";
import { SnapType } from "./common";
import { Api } from "./Api";
export declare abstract class GenericModel extends Model implements SnappedPickableModel, SelectableModel {
    protected _api: Api;
    readonly isSelectable = true;
    protected selection: number[];
    constructor(modelId: string, _api: Api);
    pick(caster: Caster): Promise<IIntersection>;
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
    private intersectModel;
    areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection>;
    setSelection(ids: number[]): void;
    clearSelection(): void;
    dispose(): void;
}
