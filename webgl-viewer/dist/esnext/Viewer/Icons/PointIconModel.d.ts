import { Model, PickableModel } from "../Model";
import { IIntersection } from "../Picker/IIntersection";
import { Caster } from "../Picker/Caster";
import { PointIcon } from "../../interfaces";
import { CameraSubject } from "../CameraSubject";
import { RenderingManager } from "../Rendering/RenderingManager";
export declare class PointIconModel extends Model implements PickableModel {
    private _data;
    private _camera;
    private _container;
    private _renderingManager;
    private readonly batchSize;
    private readonly badgeAtlasSize;
    private readonly iconSizeInAtlas;
    private iconPaths;
    private badgeTextureAtlas;
    private iconsAtlas;
    private canvas2d;
    private context2d;
    constructor(_data: PointIcon[], _camera: CameraSubject, _container: HTMLElement, _renderingManager: RenderingManager);
    private get batches();
    pick: (caster: Caster) => Promise<IIntersection>;
    private createBadgeTextureAtlas;
    update(): Promise<void>;
    private clear;
    private createIconTextureAtlas;
    private createImage;
    private computeBoundingBox;
}
