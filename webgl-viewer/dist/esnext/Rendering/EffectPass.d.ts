import { Pass } from "three/examples/jsm/postprocessing/Pass";
import { ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from "three";
export declare class EffectPass extends Pass {
    private screen;
    private scene;
    private camera;
    constructor(material: ShaderMaterial);
    getFullscreenMaterial(): ShaderMaterial;
    setFullscreenMaterial(material: ShaderMaterial): void;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget): void;
}
