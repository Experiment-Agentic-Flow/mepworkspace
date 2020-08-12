import { Scene, Camera, WebGLRenderer, WebGLRenderTarget, ShaderMaterial } from "three";
import { RenderingManager } from "./RenderingManager";
import { Settings } from "../Settings";
import { ScreenPass } from "./ScreenPass";
export declare class DepthPeelingRenderPass extends ScreenPass {
    private renderingManager;
    private settings;
    scene: Scene;
    camera: Camera;
    globalOpacity: number;
    private readonly peelsCount;
    private peelRenderTargets;
    private depthTextures;
    private combinePeelsPass;
    private backgroundMaterial;
    private get depthPeelingEnabled();
    constructor(renderingManager: RenderingManager, settings: Settings, scene: Scene, camera: Camera);
    private createCombinePeelsMaterial;
    private setBackgroundMaterial;
    getBackgroundMaterial(): ShaderMaterial;
    private renderWithDepthPeeling;
    private renderTraditional;
    setSize(width: number, height: number): void;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void;
}
