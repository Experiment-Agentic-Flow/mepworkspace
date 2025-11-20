import { BehaviorSubject } from "rxjs";
import { Model } from "./Model.js";
import { Box3, Scene } from "three";
import { Selection } from "./Selection.js";
export declare class Models {
    #private;
    private selection;
    worldBoundingBox: BehaviorSubject<Box3>;
    constructor(scene: Scene, selection: Selection);
    private setupSelection;
    add(model: Model, addToScene?: boolean): void;
    remove(modelId: string): Promise<void>;
    get(modelId: string): Model;
    getModels<TT extends Model>(type?: new (...params: any) => TT): TT[];
    getBoundingBoxesIterable(): IterableIterator<Box3>;
    private recalculateWorldBoundingBox;
}
