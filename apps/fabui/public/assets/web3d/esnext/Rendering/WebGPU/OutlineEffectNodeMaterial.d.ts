import { Texture } from "three";
import { MeshBasicNodeMaterial } from "../../Three.WebGPU.js";
export declare class OutlineEffectNodeMaterial extends MeshBasicNodeMaterial {
    private maskTexture;
    constructor(maskTexture: Texture);
    updatePixelRatio(): void;
}
