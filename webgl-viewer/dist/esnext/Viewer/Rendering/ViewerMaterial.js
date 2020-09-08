import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
export class ViewerMaterial extends DepthPeelingMaterial {
    constructor(parameters, globalUniforms) {
        super(parameters, globalUniforms);
        // We need this boolean as rollup copies this class for each plugin, so instanceof doesnt work :(
        this.isViewerMaterial = true;
        this.clipping = true;
        this.alphaTest = 0.01;
        this.morphTargets = false;
        this.lights = false;
    }
    setIntersection(state) {
        this.clipIntersection = state;
        this.needsUpdate = true;
    }
}
//# sourceMappingURL=ViewerMaterial.js.map