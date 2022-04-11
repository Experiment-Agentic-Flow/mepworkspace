var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _Models_models, _Models_modelContainer;
import { BehaviorSubject } from "rxjs";
import { Box3, Object3D } from "three";
export class Models {
    constructor(scene, selection) {
        this.selection = selection;
        _Models_models.set(this, void 0);
        _Models_modelContainer.set(this, void 0);
        this.worldBoundingBox = new BehaviorSubject(new Box3());
        __classPrivateFieldSet(this, _Models_models, new Map(), "f");
        __classPrivateFieldSet(this, _Models_modelContainer, new Object3D(), "f");
        scene.add(__classPrivateFieldGet(this, _Models_modelContainer, "f"));
        this.setupSelection(selection);
    }
    setupSelection(selection) {
        selection.subscribe(() => {
            for (const [m] of __classPrivateFieldGet(this, _Models_models, "f")) {
                const model = m;
                if (!model.setSelection)
                    continue;
                const ids = selection.get(model.name);
                if (!ids || ids.length === 0)
                    model.clearSelection();
                else
                    model.setSelection(ids);
            }
        });
    }
    async add(model, addToScene = true) {
        if (this.get(model.name))
            throw new Error("A model with the same id is already loaded. " + model.name);
        const recalculate = () => {
            __classPrivateFieldGet(this, _Models_models, "f").set(model, model.getModelBoundingBox());
            this.recalculateWorldBoundingBox();
        };
        model.subscribeToBoundingBox(recalculate);
        model.subscribeToTransform(recalculate);
        __classPrivateFieldGet(this, _Models_models, "f").set(model, model.getModelBoundingBox());
        if (addToScene)
            __classPrivateFieldGet(this, _Models_modelContainer, "f").add(model);
    }
    async remove(modelId) {
        const model = this.get(modelId);
        if (!model)
            throw new Error(`Model ${modelId} not found`);
        __classPrivateFieldGet(this, _Models_models, "f").delete(model);
        this.recalculateWorldBoundingBox();
        __classPrivateFieldGet(this, _Models_modelContainer, "f").remove(model);
        this.selection.delete(modelId);
        await model.dispose();
    }
    get(modelId) {
        return Array.from(__classPrivateFieldGet(this, _Models_models, "f").keys()).find(m => m.name === modelId);
    }
    getIterable() {
        return __classPrivateFieldGet(this, _Models_models, "f").keys();
    }
    getBoundingBoxesIterable() {
        return __classPrivateFieldGet(this, _Models_models, "f").values();
    }
    recalculateWorldBoundingBox() {
        this.worldBoundingBox.value.makeEmpty();
        __classPrivateFieldGet(this, _Models_models, "f").forEach(box => this.worldBoundingBox.value.union(box));
        this.worldBoundingBox.next(this.worldBoundingBox.value);
    }
}
_Models_models = new WeakMap(), _Models_modelContainer = new WeakMap();
//# sourceMappingURL=Models.js.map