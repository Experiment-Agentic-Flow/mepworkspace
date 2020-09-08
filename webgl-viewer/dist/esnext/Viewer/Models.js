import { BehaviorSubject } from "rxjs";
import { Box3, Object3D } from "three";
export class Models {
    constructor(scene) {
        this._worldBoundingBox = new Box3();
        this.worldBoundingBox = new BehaviorSubject(this._worldBoundingBox);
        this.boundingboxes = new Set();
        this._models = new Set();
        this._modelContainer = new Object3D();
        scene.add(this._modelContainer);
    }
    addBoundingBox(box$) {
        if (this.boundingboxes.has(box$)) {
            this.recalcuateWorldBoundingBox();
            return false;
        }
        else {
            box$.subscribe(() => this.recalcuateWorldBoundingBox());
            this.boundingboxes.add(box$);
            this._worldBoundingBox.union(box$.value);
            this.worldBoundingBox.next(this._worldBoundingBox);
            return true;
        }
    }
    removeBoundingBox(box$) {
        if (this.boundingboxes.has(box$)) {
            this.boundingboxes.delete(box$);
        }
        this.recalcuateWorldBoundingBox();
    }
    add(object, addToScene = true) {
        if (this.addBoundingBox(object.boundingBox)) {
            this._models.add(object);
        }
        if (addToScene) {
            this._modelContainer.add(object);
        }
    }
    remove(object) {
        this.removeBoundingBox(object.boundingBox);
        this._models.delete(object);
        this._modelContainer.remove(object);
    }
    get(modelId) {
        return Array.from(this._models).find(m => m.name === modelId);
    }
    getIterable() {
        return this._models.values();
    }
    recalcuateWorldBoundingBox() {
        this._worldBoundingBox.makeEmpty();
        this.boundingboxes.forEach(box => this._worldBoundingBox.union(box.value));
        this.worldBoundingBox.next(this._worldBoundingBox);
    }
}
//# sourceMappingURL=Models.js.map