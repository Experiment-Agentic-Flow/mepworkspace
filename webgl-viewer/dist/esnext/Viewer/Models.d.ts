import { BehaviorSubject } from "rxjs";
import { Model } from "./Model";
import { Box3, Scene } from "three";
export declare class Models {
    worldBoundingBox: BehaviorSubject<Box3>;
    boundingboxes: Set<BehaviorSubject<Box3>>;
    private _worldBoundingBox;
    private _models;
    private _modelContainer;
    constructor(scene: Scene);
    private addBoundingBox;
    private removeBoundingBox;
    add(object: Model, addToScene?: boolean): void;
    remove(object: Model): void;
    get(modelId: string): Model;
    getIterable(): IterableIterator<Model>;
    private recalcuateWorldBoundingBox;
}
