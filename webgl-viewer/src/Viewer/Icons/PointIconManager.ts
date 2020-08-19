import { Api } from "../Api";
import { Scene } from "three";
import { PointIconModel } from "./PointIconModel";
import { PointIcon, PointIcons, WebglViewerEventName } from "../../interfaces";
import { makeIterator } from "../Helpers/Utils";
import { ScreenRenderPass } from "../Rendering/ScreenRenderPass";

export class PointIconManager implements PointIcons {
    private _data: PointIcon[] = [];
    protected _model: PointIconModel;

    constructor(protected _api: Api) {
        this._model = new PointIconModel(
            this._data,
            this._api.camera,
            this._api.container,
            this._api.renderingManager
        );
        this._api.models.add(this._model, false);
        this.createRenderPass();
        _api.eventDispatcher.subscribe(WebglViewerEventName.NavigationEnd, () => this._model.update());
    }

    [Symbol.iterator] = () => makeIterator(this._data, icon => icon);

    private createRenderPass(): void {
        const scene = new Scene();
        scene.add(this._model);
        const pass = new ScreenRenderPass(scene, this._api.camera.value);
        pass.clear = false;
        this._api.camera.subscribe(c => pass.camera = c);
        this._api.renderingManager.composer.addPass(pass);
    }

    public async add(pointIcon: PointIcon | PointIcon[]): Promise<void> {
        const objects = pointIcon instanceof Array ? pointIcon : [pointIcon];
        objects.forEach(p => this._data.push(p));
        await this._model.update();
    }

    public async remove(pointIcon: PointIcon | PointIcon[]): Promise<void> {
        const objects = pointIcon instanceof Array ? pointIcon : [pointIcon];
        objects.forEach(p => this._data.splice(this._data.indexOf(p), 1));
        await this._model.update();
    }

    public clear(): void {
        this._data.splice(0, this._data.length);
        this._model.update();
    }
}
