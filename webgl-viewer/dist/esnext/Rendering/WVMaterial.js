import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
export class WVMaterial extends DepthPeelingMaterial {
    constructor(parameters, globalUniforms) {
        super(parameters, globalUniforms);
        // We need this boolean as rollup copies this class for each plugin, so instanceof doesnt work :(
        this.isWVMaterial = true;
        this.clipping = true;
        this.lights = false;
    }
    setIntersection(state) {
        this.clipIntersection = state;
        this.needsUpdate = true;
    }
    get color() {
        return this.uniforms.diffuse.value;
    }
}
//# sourceMappingURL=WVMaterial.js.map