import { Color, ShaderMaterialParameters } from "three";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial.js";
import { GlobalMaterialUniforms } from "./RenderingManager.js";
export declare class Web3DMaterial extends DepthPeelingMaterial {
    readonly isWVMaterial = true;
    setIntersection(state: boolean): void;
    get color(): Color;
    set color(color: Color);
    protected constructor(parameters: ShaderMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    clone(): this;
    copy(material: Web3DMaterial): this;
}
