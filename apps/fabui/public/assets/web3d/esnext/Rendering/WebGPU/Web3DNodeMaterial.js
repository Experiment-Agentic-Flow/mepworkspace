import { MeshBasicNodeMaterial, uniform } from "../../Three.WebGPU.js";
import { Texture } from "three";
// TODO: Decouple from MeshBasicNodeMaterial and make it like a ShaderMaterial?
export class Web3DNodeMaterial extends MeshBasicNodeMaterial {
    isWeb3DNodeMaterial = true;
    uniforms = {};
    constructor(parameters) {
        super(parameters);
    }
    addUniform(name, value, type) {
        if (value instanceof Texture)
            type = 'texture'; // Texture type must be given explicitly
        this.uniforms[name] = uniform(value, type).label(name);
    }
    getUniformsList() {
        return [...Object.values(this.uniforms)];
    }
}
//# sourceMappingURL=Web3DNodeMaterial.js.map