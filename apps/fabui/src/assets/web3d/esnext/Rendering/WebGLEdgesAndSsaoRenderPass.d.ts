import { Api } from "../Api.js";
import { RenderingManager } from "./RenderingManager.js";
import { Material, RenderTarget, ShaderMaterial, WebGLRenderer } from "three";
import { EdgesAndSsaoRenderPass } from "./EdgesAndSsaoRenderPass.js";
export declare class WebGLEdgesAndSsaoRenderPass extends EdgesAndSsaoRenderPass {
    constructor(api: Api, renderingManager: RenderingManager);
    createEdgesMaterial(): ShaderMaterial;
    createSsaoMaterial(simple: boolean): ShaderMaterial;
    protected renderWithEdges(renderer: WebGLRenderer, renderTarget: RenderTarget, renderSsao: boolean, shouldRenderMaterial: (m: Material) => boolean): void;
    private renderSsao;
}
