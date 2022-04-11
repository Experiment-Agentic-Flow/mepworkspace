import { Color, ShaderMaterialParameters } from "three";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
import { GlobalMaterialUniforms } from "./RenderingManager";
export declare class WVMaterial extends DepthPeelingMaterial {
    readonly isWVMaterial = true;
    setIntersection(state: boolean): void;
    get color(): Color;
    protected constructor(parameters: ShaderMaterialParameters, globalUniforms: GlobalMaterialUniforms);
}
