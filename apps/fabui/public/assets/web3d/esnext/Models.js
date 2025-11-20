import { BehaviorSubject } from "rxjs";
import { Box3, Object3D } from "three";
export class Models {
    selection;
    worldBoundingBox;
    #models;
    #modelContainer;
    constructor(scene, selection) {
        this.selection = selection;
        this.worldBoundingBox = new BehaviorSubject(new Box3());
        this.#models = new Map();
        this.#modelContainer = new Object3D();
        scene.add(this.#modelContainer);
        this.setupSelection(selection);
    }
    setupSelection(selection) {
        selection.subscribe((origin) => {
            for (const [m] of this.#models) {
                const model = m;
                if (!model._setSelection || origin === model)
                    continue;
                const ids = selection.get(model.modelId);
                if (!ids || ids.length === 0)
                    model._clearSelection();
                else
                    model._setSelection(ids);
            }
        });
    }
    add(model, addToScene = true) {
        if (this.get(model.modelId))
            throw new Error("A model with the same id is already loaded. " + model.modelId);
        const recalculate = () => {
            this.#models.set(model, model.getModelBoundingBox());
            this.recalculateWorldBoundingBox();
        };
        model.subscribeToBoundingBox(recalculate);
        model.subscribeToTransform(recalculate);
        this.#models.set(model, model.getModelBoundingBox());
        if (addToScene)
            this.#modelContainer.add(model.root);
    }
    async remove(modelId) {
        const model = this.get(modelId);
        if (!model)
            throw new Error(`Model ${modelId} not found`);
        this.#models.delete(model);
        this.recalculateWorldBoundingBox();
        this.#modelContainer.remove(model.root);
        if (this.selection.has(modelId))
            this.selection.delete(modelId, model);
        await model.dispose();
    }
    get(modelId) {
        return Array.from(this.#models.keys()).find(m => m.modelId === modelId);
    }
    getModels(type) {
        const array = Array.from(this.#models.keys());
        return type === undefined ? array : array.filter(m => m instanceof type);
    }
    getBoundingBoxesIterable() {
        return this.#models.values();
    }
    recalculateWorldBoundingBox() {
        this.worldBoundingBox.value.makeEmpty();
        this.#models.forEach(box => this.worldBoundingBox.value.union(box));
        this.worldBoundingBox.next(this.worldBoundingBox.value);
    }
}
//# sourceMappingURL=Models.js.map