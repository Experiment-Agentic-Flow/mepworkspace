import { TransformControls } from "@technology/web3d/dist/esnext/Tools/TransformControls.js";
import { Tool } from "@technology/web3d/dist/esnext/Tools/Tool.js";
export class EntityTransformTool extends Tool {
    _api;
    transformControls;
    get name() {
        return "entityTransform";
    }
    constructor(_api) {
        super();
        this._api = _api;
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
    get enabled() {
        return !!this.transformControls;
    }
    set enabled(enabled) {
        enabled ? this.enable() : this.disable();
    }
    enable() {
        this._api.toolManager.tools.picking.enabled = true;
        let model;
        const objects = [];
        this.transformControls = new TransformControls(this._api);
        this.transformControls.addEventListener("change", () => this._api.renderingManager.redraw());
        this.transformControls.addEventListener('dragging-changed', (event) => {
            // @ts-ignore
            if (event.value) {
                this._api.eventDispatcher.dragStart(this);
            }
            else {
                this._api.eventDispatcher.dragEnd(this);
                model.setEntityTransform(objects[0].userData.entityId, objects[0].matrix);
            }
        });
        this.transformControls.addEventListener("objectChange", (event) => {
            // TODO: bounding box update should be sent by Worker maybe?
            model.expandBoundingBox(objects[0]);
            for (const o of objects) {
                if (o !== objects[0]) {
                    o.matrixWorld.copy(objects[0].matrixWorld);
                    o.matrix.copy(objects[0].matrix);
                    o.position.copy(objects[0].position);
                    o.quaternion.copy(objects[0].quaternion);
                    o.scale.copy(objects[0].scale);
                }
            }
        });
        // TODO: unsubscribe on disable
        this._api.eventDispatcher.subscribe("pick" /* Web3DEventName.Pick */, (event) => {
            if (event.detail.id === undefined) {
                if (objects.length > 0)
                    objects[0].matrixAutoUpdate = false;
                objects.length = 0;
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
                return;
            }
            model = this._api.models.get(event.detail.modelId);
            objects.length = 0;
            model.root.traverse(o => {
                if (o.userData.entityId === event.detail.id)
                    objects.push(o);
            });
            if (objects.length === 0)
                return;
            objects[0].matrixAutoUpdate = true;
            this.transformControls.attach(objects[0]);
            if (!this.transformControls.parent)
                this._api.scene.add(this.transformControls);
        });
        // TODO: unsubscribe on disable
        this._api.camera.subscribe(() => {
            if (!this.transformControls || !this.transformControls.object)
                return;
            // detach transform controls if object was removed by camera culling
            if (!this.transformControls.object.parent) {
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
            }
        });
    }
    disable() {
        if (!this.transformControls)
            return;
        this.transformControls.detach();
        this._api.scene.remove(this.transformControls);
        this.transformControls.dispose();
        this.transformControls = undefined;
    }
}
//# sourceMappingURL=EntityTransformTool.js.map