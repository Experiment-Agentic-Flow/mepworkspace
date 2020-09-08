import { Points, Texture, Object3D } from "three";
import { PointIcon } from "../../interfaces";
import { PointIconCluster } from "./PointIconClusterer";
import { CameraSubject } from "../CameraSubject";
import { RenderingManager } from "../Rendering/RenderingManager";
export declare class PointIconBatch extends Object3D {
    private _camera;
    private _container;
    private _renderingManager;
    private badgeTextureAtlas;
    private badgeAtlasSize;
    private iconsAtlas;
    private iconPaths;
    icons: Points;
    private badges;
    private _data;
    private _clusterer;
    constructor(_camera: CameraSubject, _container: HTMLElement, _renderingManager: RenderingManager, badgeTextureAtlas: Texture, badgeAtlasSize: number, iconsAtlas: Texture, iconPaths: string[]);
    clearData(): void;
    addIconData(icon: PointIcon): void;
    isEmpty(): boolean;
    update(): void;
    private getGlobalUniformsWithoutOpacity;
    private createIcons;
    private createBadges;
    private fillIconUVs;
    getCluster(index: number): PointIconCluster;
    private updateGeometry;
}
