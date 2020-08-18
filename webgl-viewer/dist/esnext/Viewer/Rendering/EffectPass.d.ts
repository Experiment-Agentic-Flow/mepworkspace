import { Pass } from "three/examples/jsm/postprocessing/Pass";
import { ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from "three";
export declare class EffectPass extends Pass {
    private _renderToScreen;
    private screen;
    private scene;
    private camera;
    get renderToScreen(): boolean;
    set renderToScreen(value: boolean);
    constructor(material: ShaderMaterial, _renderToScreen: boolean);
    getFullscreenMaterial(): ShaderMaterial;
    setFullscreenMaterial(material: ShaderMaterial): void;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void;
}
