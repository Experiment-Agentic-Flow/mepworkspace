import { RenderingManager } from "./RenderingManager";
import { Settings } from "../common";
import { WVCamera } from "./WVCamera";
import { SettingsDispatcher } from "../SettingsDispatcher";
export declare class WVBackground {
    private renderingManager;
    private settingsDispatcher;
    private camera;
    private background;
    private currentBackground;
    private boxMesh;
    private planeMesh;
    private currentBackgroundVersion;
    private backgroundEuler;
    private backgroundScene;
    private backgroundCamera;
    constructor(renderingManager: RenderingManager, settingsDispatcher: SettingsDispatcher<Settings>, camera: WVCamera);
    private syncCamera;
    private update;
    private toGradient;
    private toColor;
    private toTexture;
    private toSkybox;
    private getImagesFromSkyboxAtlas;
    render(): void;
}
