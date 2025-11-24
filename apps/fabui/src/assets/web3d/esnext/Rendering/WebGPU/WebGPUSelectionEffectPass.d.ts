import { Color } from "three";
import { SelectionEffectPass } from "../SelectionEffectPass.js";
import { MeshBasicNodeMaterial } from "../../Three.WebGPU.js";
import { RenderingManager } from "../RenderingManager.js";
import { Api } from "../../Api.js";
export declare class WebGPUSelectionEffectPass extends SelectionEffectPass {
    maskMaterial: MeshBasicNodeMaterial;
    constructor(api: Api, renderingManager: RenderingManager, selectionColor: Color);
}
