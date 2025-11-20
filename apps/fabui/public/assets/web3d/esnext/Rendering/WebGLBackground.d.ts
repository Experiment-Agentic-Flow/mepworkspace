import { ShaderMaterial } from "three";
import { Background } from "./Background.js";
export declare class WebGLBackground extends Background {
    createPlaneMaterial(): ShaderMaterial;
    renderCubemap(): void;
}
