import { ShaderMaterialParameters } from "three";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
import { GlobalMaterialUniforms } from "./RenderingManager";

export class ViewerMaterial extends DepthPeelingMaterial {
    // We need this boolean as rollup copies this class for each plugin, so instanceof doesnt work :(
    readonly isViewerMaterial = true;

    setIntersection(state: boolean): void {
        this.clipIntersection = state;
        this.needsUpdate = true;
    }

    protected constructor(parameters: ShaderMaterialParameters, globalUniforms: GlobalMaterialUniforms) {
        super(parameters, globalUniforms);
        this.clipping = true;
        this.alphaTest = 0.01;
        this.morphTargets = false;
        this.lights = false;
    }
}
