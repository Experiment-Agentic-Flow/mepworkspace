import { Background } from "../Background.js";
import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
export declare class WebGPUBackground extends Background {
    createPlaneMaterial(): Web3DNodeMaterial;
    renderCubemap(): void;
}
