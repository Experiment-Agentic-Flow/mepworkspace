import { Scene } from "three";
import { PointIconModel } from "./PointIconModel";
import { makeIterator } from "../Helpers/Utils";
import { ScreenRenderPass } from "../Rendering/ScreenRenderPass";
export class PointIconManager {
    constructor(_api) {
        this._api = _api;
        this._data = [];
        this[Symbol.iterator] = () => makeIterator(this._data, icon => icon);
        this._model = new PointIconModel(this._data, this._api.camera, this._api.container, this._api.renderingManager);
        this._api.models.add(this._model, false);
        this.createRenderPass();
        _api.eventDispatcher.subscribe("navigationend" /* NavigationEnd */, () => this._model.update());
    }
    createRenderPass() {
        const scene = new Scene();
        scene.add(this._model);
        const pass = new ScreenRenderPass(scene, this._api.camera.value);
        pass.clear = false;
        this._api.camera.subscribe(c => pass.camera = c);
        this._api.renderingManager.composer.addPass(pass);
    }
    async add(pointIcon) {
        const objects = pointIcon instanceof Array ? pointIcon : [pointIcon];
        objects.forEach(p => this._data.push(p));
        await this._model.update();
    }
    async remove(pointIcon) {
        const objects = pointIcon instanceof Array ? pointIcon : [pointIcon];
        objects.forEach(p => this._data.splice(this._data.indexOf(p), 1));
        await this._model.update();
    }
    clear() {
        this._data.splice(0, this._data.length);
        this._model.update();
    }
}
//# sourceMappingURL=PointIconManager.js.map