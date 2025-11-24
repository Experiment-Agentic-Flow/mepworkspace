import { Vector3 } from "three";
import { TransformControls } from "./TransformControls.js";
import { Tool } from "./Tool.js";
import { addIntersection } from "../InputHandler.js";
import { mergeMap } from "rxjs/operators";
export class ModelTransformTool extends Tool {
    _api;
    transformControls;
    tapsObservable;
    tapsSubscription;
    transformControlsDetachListener;
    get name() {
        return "modelTransform";
    }
    constructor(_api) {
        super();
        this._api = _api;
        this.tapsObservable = this._api.inputHandler.createTapObservable({ button: 0 /* MouseButton.left */, touchCount: 1 })
            .pipe(mergeMap(addIntersection(this._api.inputHandler.picker)));
        this.transformControlsDetachListener = () => {
            if (!this.transformControls || !this.transformControls.object)
                return;
            // detach transform controls if object was removed by camera culling
            if (!this.transformControls.object.parent) {
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
            }
        };
    }
    setMove() {
        if (this.transformControls)
            this.transformControls.setMode("translate");
    }
    setRotate() {
        if (this.transformControls)
            this.transformControls.setMode("rotate");
    }
    setScale() {
        if (this.transformControls)
            this.transformControls.setMode("scale");
    }
    setLocal() {
        if (this.transformControls)
            this.transformControls.setSpace("local");
    }
    setWorld() {
        if (this.transformControls)
            this.transformControls.setSpace("world");
    }
    get enabled() {
        return !!this.transformControls;
    }
    set enabled(enabled) {
        enabled ? this.enable() : this.disable();
    }
    enable() {
        let model;
        this.transformControls = new TransformControls(this._api);
        this.transformControls.addEventListener("change", () => this._api.renderingManager.redraw());
        this.transformControls.addEventListener('dragging-changed', (event) => {
            // @ts-ignore
            if (event.value) {
                this._api.eventDispatcher.dragStart(this);
            }
            else {
                this._api.eventDispatcher.dragEnd(this);
            }
        });
        this.transformControls.addEventListener("objectChange", (event) => {
            model.transformCallback();
        });
        this.tapsSubscription = this.tapsObservable.subscribe(e => {
            if (e.intersection && e.intersection.model
                && e.intersection.model.getModelBoundingBox().getSize(new Vector3()).length() < 10000) { // Do not transform large models
                model = e.intersection.model;
                this.transformControls.attach(model.root);
                if (!this.transformControls.parent)
                    this._api.scene.add(this.transformControls);
            }
            else {
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
            }
        });
        this._api.camera.subscribe(this.transformControlsDetachListener);
    }
    disable() {
        if (!this.transformControls)
            return;
        this.transformControls.detach();
        this._api.scene.remove(this.transformControls);
        this.transformControls.dispose();
        this.transformControls = undefined;
        this._api.camera.unsubscribe(this.transformControlsDetachListener);
        if (this.tapsSubscription) {
            this.tapsSubscription.unsubscribe();
            this.tapsSubscription = undefined;
        }
    }
}
//# sourceMappingURL=ModelTransformTool.js.map