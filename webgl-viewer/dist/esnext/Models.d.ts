import { BehaviorSubject } from "rxjs";
import { Model } from "./Model";
import { Box3, Scene } from "three";
import { Selection } from "./Selection";
export declare class Models {
    #private;
    private selection;
    worldBoundingBox: BehaviorSubject<Box3>;
    constructor(scene: Scene, selection: Selection);
    private setupSelection;
    add(model: Model, addToScene?: boolean): Promise<void>;
    remove(modelId: string): Promise<void>;
    get(modelId: string): Model;
    getIterable(): IterableIterator<Model>;
    getBoundingBoxesIterable(): IterableIterator<Box3>;
    private recalculateWorldBoundingBox;
}
