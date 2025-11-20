import { WebGLBackground } from "./WebGLBackground.js";
import { WebGLEdgesAndSsaoRenderPass } from "./WebGLEdgesAndSsaoRenderPass.js";
import { Api } from "../Api.js";
import { WebGLRenderTarget } from "three";
import { RenderingManager } from "./RenderingManager.js";
import { WebGLSelectionEffectPass } from "./WebGLSelectionEffectPass.js";
import { PassComposer } from "./PassComposer.js";
export declare class WebGLPassComposer extends PassComposer {
    mainRenderTarget: WebGLRenderTarget;
    renderTarget: WebGLRenderTarget;
    edgesAndSsaoRenderPass: WebGLEdgesAndSsaoRenderPass;
    selectionEffectPass: WebGLSelectionEffectPass;
    background: WebGLBackground;
    private depthPeelingRenderPass;
    private debugPass;
    private fxaaPass;
    private copyPassWithDepth;
    private copyPass;
    private fxaaAuto;
    constructor(api: Api, renderingManager: RenderingManager);
    protected updateFxaa(): void;
    render(renderMain?: boolean): void;
    protected blit(src: WebGLRenderTarget, dst: WebGLRenderTarget): void;
    private renderFxaa;
    setSize(width: number, height: number): void;
    dispose(): void;
}
