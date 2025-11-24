import { Material, RenderTarget } from "three";
import { Api } from "../../Api.js";
import { RenderingManager } from "../RenderingManager.js";
import { EdgesAndSsaoRenderPass } from "../EdgesAndSsaoRenderPass.js";
import { MeshBasicNodeMaterial } from "../../Three.WebGPU.js";
import WebGPURenderer from "./WebGPURenderer.js";
export declare class WebGPUEdgesAndSsaoRenderPass extends EdgesAndSsaoRenderPass {
    private seedUniform;
    constructor(api: Api, renderingManager: RenderingManager);
    init(): void;
    createEdgesMaterial(): MeshBasicNodeMaterial;
    createSsaoMaterial(simple: boolean): MeshBasicNodeMaterial;
    protected renderWithEdges(renderer: WebGPURenderer, renderTarget: RenderTarget, renderSsao: boolean, shouldRenderMaterial: (m: Material) => boolean): void;
    private renderSsao;
}
