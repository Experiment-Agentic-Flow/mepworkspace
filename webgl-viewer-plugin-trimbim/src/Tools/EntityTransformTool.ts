import {PickEventDetail, Tool, WebglViewerEventName} from "@technology/webgl-viewer/dist/esnext/common";
import {Api} from "@technology/webgl-viewer/dist/esnext/Api";
import {Object3D} from "three";
import {PickingTool} from "@technology/webgl-viewer/dist/esnext/Tools/PickingTool";
import {TrimbimModel} from "../Model/TrimbimModel";
import {TransformControls} from "@technology/webgl-viewer/dist/esnext/Tools/TransformControls";

export class EntityTransformTool implements Tool {
    private transformControls: TransformControls;

    get name(): string {
        return "entityTransform";
    }

    constructor(private _api: Api) {
    }

    setMove(): void {
        if (this.transformControls)
            this.transformControls.setMode("translate");
    }

    setRotate(): void {
        if (this.transformControls)
            this.transformControls.setMode("rotate");
    }

    setScale(): void {
        if (this.transformControls)
            this.transformControls.setMode("scale");
    }

    get enabled(): boolean {
        return !!this.transformControls;
    }

    set enabled(enabled: boolean) {
        enabled ? this.enable() : this.disable();
    }

    private enable(): void {
        (this._api.toolManager.tools.picking as PickingTool).enabled = true;

        let model: TrimbimModel;
        const objects: Object3D[] = [];

        this.transformControls = new TransformControls(this._api);
        this.transformControls.addEventListener("change", () => this._api.renderingManager.redraw());
        this.transformControls.addEventListener('dragging-changed', (event) => {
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
        this._api.eventDispatcher.subscribe(WebglViewerEventName.Pick, (event: CustomEvent<PickEventDetail>) => {
            if (event.detail.id === undefined) {
                if (objects.length > 0) objects[0].matrixAutoUpdate = false;
                objects.length = 0;
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
                return;
            }

            model = this._api.models.get(event.detail.modelId) as TrimbimModel;
            objects.length = 0;
            model.traverse(o => {
                if (o.userData.entityId === event.detail.id) objects.push(o);
            });
            if (objects.length === 0) return;
            objects[0].matrixAutoUpdate = true;
            this.transformControls.attach(objects[0]);
            if (!this.transformControls.parent) this._api.scene.add(this.transformControls);
        });

        // TODO: unsubscribe on disable
        this._api.camera.subscribe(() => {
            if (!this.transformControls || !this.transformControls.object) return;

            // detach transform controls if object was removed by camera culling
            if (!this.transformControls.object.parent) {
                this.transformControls.detach();
                this._api.scene.remove(this.transformControls);
            }
        });
    }

    private disable(): void {
        if (!this.transformControls) return;

        this.transformControls.detach();
        this._api.scene.remove(this.transformControls);
        this.transformControls.dispose();
        this.transformControls = undefined;
    }
}
