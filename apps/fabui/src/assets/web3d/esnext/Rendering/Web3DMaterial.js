import { DepthPeelingMaterial } from "./DepthPeelingMaterial.js";
export class Web3DMaterial extends DepthPeelingMaterial {
    // We need this boolean as rollup copies this class for each plugin, so instanceof doesnt work :(
    isWVMaterial = true;
    setIntersection(state) {
        this.clipIntersection = state;
        this.needsUpdate = true;
    }
    get color() {
        return this.uniforms.diffuse.value;
    }
    set color(color) {
        this.uniforms.diffuse.value = color;
    }
    constructor(parameters, globalUniforms) {
        super(parameters, globalUniforms);
        this.clipping = true;
        this.lights = false;
    }
    clone() {
        throw new Error("Material is not cloneable");
    }
    copy(material) {
        throw new Error("Material can not be copied");
    }
}
//# sourceMappingURL=Web3DMaterial.js.map