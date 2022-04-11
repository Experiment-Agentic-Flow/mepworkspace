import {Color, ShaderMaterialParameters} from "three";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
import { GlobalMaterialUniforms } from "./RenderingManager";

export class WVMaterial extends DepthPeelingMaterial {
    // We need this boolean as rollup copies this class for each plugin, so instanceof doesnt work :(
    readonly isWVMaterial = true;

    setIntersection(state: boolean): void {
        this.clipIntersection = state;
        this.needsUpdate = true;
    }

    get color(): Color {
        return this.uniforms.diffuse.value;
    }

    protected constructor(parameters: ShaderMaterialParameters, globalUniforms: GlobalMaterialUniforms) {
        super(parameters, globalUniforms);
        this.clipping = true;
        this.lights = false;
    }
}
