import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass";
import { WebGLRenderer, WebGLRenderTarget } from "three";
export declare class FXAAPass extends ShaderPass {
    constructor();
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget, deltaTime: number, maskActive: boolean): void;
    setSize(width: number, height: number): void;
}
