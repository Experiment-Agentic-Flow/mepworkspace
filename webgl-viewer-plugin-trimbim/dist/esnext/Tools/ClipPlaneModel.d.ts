import { Model, SelectableModel } from "@technology/webgl-viewer/dist/esnext/Model";
import { Caster } from "@technology/webgl-viewer/dist/esnext/Picker/Caster";
import { IIntersection } from "@technology/webgl-viewer/dist/esnext/Picker/IIntersection";
export declare class ClipPlaneModel extends Model implements SelectableModel {
    static get ModelId(): string;
    readonly isSelectable = true;
    constructor();
    areaPick(caster: Caster): Promise<IIntersection>;
    clearSelection(): void;
    setSelection(ids: number[]): void;
    pick(caster: Caster): Promise<IIntersection>;
}
