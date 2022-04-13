import { Scene, WebGLRenderer, WebGLRenderTarget, DepthTexture } from "three";
import { RenderingManager } from "./RenderingManager";
import { WVCamera } from "./WVCamera";
import { EdgesAndSsaoRenderPass } from "./EdgesAndSsaoRenderPass";
import { WVBackground } from "./WVBackground";
import { Pass } from "three/examples/jsm/postprocessing/Pass";
import { SettingsDispatcher } from "../SettingsDispatcher";
import { Settings } from "../common";
export declare class DepthPeelingRenderPass extends Pass {
    private renderingManager;
    private settingsDispatcher;
    scene: Scene;
    camera: WVCamera;
    private background;
    private edgesAndSsaoPass;
    private peelRenderTargets;
    private combinePeelsPass;
    private get depthPeelingEnabled();
    get peelsCount(): number;
    set peelsCount(peelsCount: number);
    constructor(renderingManager: RenderingManager, settingsDispatcher: SettingsDispatcher<Settings>, scene: Scene, camera: WVCamera, background: WVBackground, edgesAndSsaoPass: EdgesAndSsaoRenderPass);
    private createRenderTarget;
    private createCombinePeelsMaterial;
    private renderWithDepthPeeling;
    setSize(width: number, height: number): void;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget): void;
}
export declare function createDepthTexture(renderingManager: RenderingManager): DepthTexture;
