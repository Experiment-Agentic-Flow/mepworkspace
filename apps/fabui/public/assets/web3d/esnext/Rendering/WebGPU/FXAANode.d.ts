import { ShaderNodeObject } from "../../Three.WebGPU.js";
import { Node, TempNode, TextureNode } from "../../Three.WebGPU.js";

declare class FXAANode extends TempNode {
    textureNode: TextureNode;

    constructor(textureNode: TextureNode);
}

export default FXAANode;

export const fxaa: (node: Node) => ShaderNodeObject<FXAANode>;
