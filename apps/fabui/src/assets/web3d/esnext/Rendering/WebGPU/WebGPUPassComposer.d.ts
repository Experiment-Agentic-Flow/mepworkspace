import { PassComposer } from "../PassComposer.js";
import { RenderTarget } from "three";
import { WebGPUEdgesAndSsaoRenderPass } from "./WebGPUEdgesAndSsaoRenderPass.js";
import { WebGPUSelectionEffectPass } from "./WebGPUSelectionEffectPass.js";
import { WebGPUBackground } from "./WebGPUBackground.js";
import { Api } from "../../Api.js";
import { RenderingManager } from "../RenderingManager.js";
export declare class WebGPUPassComposer extends PassComposer {
    edgesAndSsaoRenderPass: WebGPUEdgesAndSsaoRenderPass;
    selectionEffectPass: WebGPUSelectionEffectPass;
    background: WebGPUBackground;
    private postProcessing;
    private fxaaPass;
    constructor(api: Api, renderingManager: RenderingManager);
    private getRenderer;
    render(renderMain?: boolean): void;
    protected blit(src: RenderTarget, dst: RenderTarget): void;
    protected updateFxaa(): void;
    setSize(width: number, height: number): void;
}
