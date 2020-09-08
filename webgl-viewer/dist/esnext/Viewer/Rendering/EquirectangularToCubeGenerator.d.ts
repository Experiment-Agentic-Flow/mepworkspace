import { WebGLRenderTargetCube, WebGLRenderer, Texture } from "three";
export declare class EquirectangularToCubeGenerator {
    private renderTarget;
    private readonly resolution;
    private readonly views;
    private readonly boxMesh;
    private readonly material;
    private readonly camera;
    private readonly scene;
    constructor(sourceTexture: Texture, options?: any);
    private createMaterial;
    update(renderer: WebGLRenderer): WebGLRenderTargetCube;
    dispose(): void;
}
