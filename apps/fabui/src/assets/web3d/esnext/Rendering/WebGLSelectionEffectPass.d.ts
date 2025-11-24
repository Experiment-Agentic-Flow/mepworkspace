import { Color, MeshBasicMaterial } from "three";
import { SelectionEffectPass } from "./SelectionEffectPass.js";
import { RenderingManager } from "./RenderingManager.js";
import { Api } from "../Api.js";
export declare class WebGLSelectionEffectPass extends SelectionEffectPass {
    maskMaterial: MeshBasicMaterial;
    constructor(api: Api, renderingManager: RenderingManager, selectionColor: Color);
}
