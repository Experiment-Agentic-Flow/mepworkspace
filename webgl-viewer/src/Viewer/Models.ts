import { BehaviorSubject } from "rxjs";
import { Model } from "./Model";
import { Box3, Scene, Object3D } from "three";

export class Models {
    public worldBoundingBox: BehaviorSubject<Box3>;
    public boundingboxes: Set<BehaviorSubject<Box3>>;
    private _worldBoundingBox: Box3;
    private _models: Set<Model>;
    private _modelContainer: Object3D;

    constructor(scene: Scene) {
        this._worldBoundingBox = new Box3();
        this.worldBoundingBox = new BehaviorSubject(this._worldBoundingBox);
        this.boundingboxes = new Set();
        this._models = new Set();
        this._modelContainer = new Object3D();
        scene.add(this._modelContainer);
    }

    private addBoundingBox(box$: BehaviorSubject<Box3>) {
        if (this.boundingboxes.has(box$)) {
            this.recalcuateWorldBoundingBox();
            return false;
        } else {
            box$.subscribe(() => this.recalcuateWorldBoundingBox());
            this.boundingboxes.add(box$);
            this._worldBoundingBox.union(box$.value);
            this.worldBoundingBox.next(this._worldBoundingBox);
            return true;
        }
    }

    private removeBoundingBox(box$: BehaviorSubject<Box3>) {
        if (this.boundingboxes.has(box$)) {
            this.boundingboxes.delete(box$);
        }

        this.recalcuateWorldBoundingBox();
    }

    add(object: Model, addToScene = true) {
        if (this.addBoundingBox(object.boundingBox)) {
            this._models.add(object);
        }

        if (addToScene) {
            this._modelContainer.add(object);
        }
    }

    remove(object: Model) {
        this.removeBoundingBox(object.boundingBox);
        this._models.delete(object);
        this._modelContainer.remove(object);
    }

    get(modelId: string): Model {
        return Array.from(this._models).find(m => m.name === modelId);
    }

    getIterable(): IterableIterator<Model> {
        return this._models.values();
    }

    private recalcuateWorldBoundingBox() {
        this._worldBoundingBox.makeEmpty();
        this.boundingboxes.forEach(box => this._worldBoundingBox.union(box.value));
        this.worldBoundingBox.next(this._worldBoundingBox);
    }
}
