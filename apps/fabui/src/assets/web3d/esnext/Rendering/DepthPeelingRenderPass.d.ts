import { Scene, WebGLRenderer, WebGLRenderTarget } from "three";
import { RenderingManager } from "./RenderingManager.js";
import { Web3DCamera } from "./Web3DCamera.js";
import { EdgesAndSsaoRenderPass } from "./EdgesAndSsaoRenderPass.js";
import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { SettingsDispatcher } from "../SettingsDispatcher.js";
import { Settings } from "../common.js";
export declare class DepthPeelingRenderPass extends Pass {
    private renderingManager;
    private settingsDispatcher;
    scene: Scene;
    camera: Web3DCamera;
    private edgesAndSsaoPass;
    private peelRenderTargets;
    private combinePeelsPass;
    private get depthPeelingEnabled();
    get peelsCount(): number;
    set peelsCount(peelsCount: number);
    constructor(renderingManager: RenderingManager, settingsDispatcher: SettingsDispatcher<Settings>, scene: Scene, camera: Web3DCamera, edgesAndSsaoPass: EdgesAndSsaoRenderPass);
    private createRenderTarget;
    private createCombinePeelsMaterial;
    private renderWithDepthPeeling;
    setSize(width: number, height: number): void;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget): void;
}
