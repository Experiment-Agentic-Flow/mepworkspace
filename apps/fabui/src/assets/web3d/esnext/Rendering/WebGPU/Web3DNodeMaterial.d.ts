import { MeshBasicNodeMaterial, MeshBasicNodeMaterialParameters, ShaderNodeObject, UniformNode } from "../../Three.WebGPU.js";
export declare class Web3DNodeMaterial extends MeshBasicNodeMaterial {
    readonly isWeb3DNodeMaterial = true;
    readonly uniforms: {
        [name: string]: ShaderNodeObject<UniformNode<any>>;
    };
    constructor(parameters?: MeshBasicNodeMaterialParameters);
    addUniform(name: string, value: any, type?: string): void;
    getUniformsList(): Array<ShaderNodeObject<UniformNode<any>>>;
}
