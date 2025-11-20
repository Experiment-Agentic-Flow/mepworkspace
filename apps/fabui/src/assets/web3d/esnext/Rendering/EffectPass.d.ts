import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { ShaderMaterial, WebGLRenderer, Scene, Camera, RenderTarget } from "three";
import { type WebGPURenderer } from "../Three.WebGPU.js";
export declare class EffectPass extends Pass {
    private screen;
    protected scene: Scene;
    protected camera: Camera;
    constructor(material: ShaderMaterial);
    getFullscreenMaterial(): ShaderMaterial;
    setFullscreenMaterial(material: ShaderMaterial): void;
    render(renderer: WebGLRenderer | WebGPURenderer, writeBuffer: RenderTarget): void;
    dispose(): void;
}
