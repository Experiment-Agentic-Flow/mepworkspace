import { BehaviorSubject } from "rxjs";
import { Model, SelectableModel } from "./Model";
import { Box3, Scene, Object3D } from "three";
import { Selection } from "./Selection";

export class Models {
    public worldBoundingBox: BehaviorSubject<Box3>;
    #models: Map<Model, Box3>;
    #modelContainer: Object3D;

    constructor(scene: Scene, private selection: Selection) {
        this.worldBoundingBox = new BehaviorSubject(new Box3());
        this.#models = new Map();
        this.#modelContainer = new Object3D();
        scene.add(this.#modelContainer);
        this.setupSelection(selection);
    }

    private setupSelection(selection: Selection): void {
        selection.subscribe(() => {
            for (const [m] of this.#models) {
                const model = m as Model & SelectableModel;
                if (!model.setSelection) continue;

                const ids = selection.get(model.name);
                if (!ids || ids.length === 0)
                    model.clearSelection();
                else
                    model.setSelection(ids);
            }
        });
    }

    async add(model: Model, addToScene: boolean = true): Promise<void> {
        if (this.get(model.name))
            throw new Error("A model with the same id is already loaded. " + model.name);

        const recalculate = () => {
            this.#models.set(model, model.getModelBoundingBox());
            this.recalculateWorldBoundingBox();
        };
        model.subscribeToBoundingBox(recalculate);
        model.subscribeToTransform(recalculate);
        this.#models.set(model, model.getModelBoundingBox());
        if (addToScene)
            this.#modelContainer.add(model);
    }

    async remove(modelId: string): Promise<void> {
        const model = this.get(modelId);
        if (!model) throw new Error(`Model ${modelId} not found`);

        this.#models.delete(model);
        this.recalculateWorldBoundingBox();
        this.#modelContainer.remove(model);
        this.selection.delete(modelId);
        await model.dispose();
    }

    get(modelId: string): Model {
        return Array.from(this.#models.keys()).find(m => m.name === modelId);
    }

    getIterable(): IterableIterator<Model> {
        return this.#models.keys();
    }

    getBoundingBoxesIterable(): IterableIterator<Box3> {
        return this.#models.values();
    }

    private recalculateWorldBoundingBox(): void {
        this.worldBoundingBox.value.makeEmpty();
        this.#models.forEach(box => this.worldBoundingBox.value.union(box));
        this.worldBoundingBox.next(this.worldBoundingBox.value);
    }
}
