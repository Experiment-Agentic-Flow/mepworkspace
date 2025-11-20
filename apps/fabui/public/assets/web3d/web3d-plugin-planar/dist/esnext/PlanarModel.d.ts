import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { Model, PickableModel } from "@technology/web3d/dist/esnext/Model.js";
import { Scene, Vector3 } from 'three';
import { PlanarSettings } from "./PlanarSettings.js";
import { Caster } from "@technology/web3d/dist/esnext/Picker/Caster.js";
import { IIntersection } from "@technology/web3d/dist/esnext/Picker/IIntersection.js";
export declare class PlanarModel extends Model implements PickableModel {
    #private;
    settings: PlanarSettings;
    private api;
    private scene;
    private debug;
    constructor(settings: PlanarSettings, api: Api, scene: Scene, debug: boolean);
    pick(caster: Caster): Promise<IIntersection>;
    dispose(): void;
    update: () => void;
    setVisible(visible: boolean): void;
    getCenter(): Vector3;
    setOpacity(opacity: number): void;
    setDepthTest(enable: boolean): void;
    setDepthWrite(enable: boolean): void;
    private createLodAnalyzer;
    private addListener;
    private removeListener;
    private setBoundingBox;
}
