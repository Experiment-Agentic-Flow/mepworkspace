import { Api } from "../Api";
import { DepthPeelingRenderPass } from "./DepthPeelingRenderPass";
import { RenderingManager } from "./RenderingManager";
export declare class BackgroundManager {
    private renderingManager;
    private api;
    constructor(renderingManager: RenderingManager, api: Api, renderPass: DepthPeelingRenderPass);
    update(): void;
    private toGradient;
    private toColor;
    private toTexture;
    private toSkybox;
    private nearestPow2;
    private getImagesFromSkyboxAtlas;
}
