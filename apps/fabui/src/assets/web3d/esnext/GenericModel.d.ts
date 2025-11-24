import { Model, SelectableModel, SnappedPickableModel } from "./Model.js";
import { Caster } from "./Picker/Caster.js";
import { IIntersection } from "./Picker/IIntersection.js";
import { SnapType } from "./common.js";
import { Intersection, Object3D } from "three";
import { Api } from "./Api.js";
export declare abstract class GenericModel extends Model implements SnappedPickableModel, SelectableModel {
    protected _api: Api;
    readonly isSelectable = true;
    protected selection: number[];
    constructor(modelId: string, _api: Api);
    pick(caster: Caster): Promise<IIntersection>;
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
    protected intersectModel(caster: Caster): Array<IIntersection & Intersection>;
    protected traverse(callback: (object: Object3D) => any): void;
    areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection>;
    _setSelection(ids: number[]): void;
    _clearSelection(): void;
    refreshBoundingBox(): void;
    dispose(): void;
}
