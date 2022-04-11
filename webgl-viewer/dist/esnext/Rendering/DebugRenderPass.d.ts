import { WebGLRenderTarget } from "three";
import { Api } from "../Api";
export declare class DebugRenderPass {
    private api;
    private pointsMaterial;
    private wireframeMaterial;
    constructor(api: Api);
    render(writeBuffer: WebGLRenderTarget): void;
    private renderDebug;
}
