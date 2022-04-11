import { GlobalMaterialUniforms } from "./RenderingManager";
import { LineDashedMaterialParameters } from "three";
import { WVMaterial } from "./WVMaterial";
export declare class WVLineMaterial extends WVMaterial {
    scale: number;
    dashSize: number;
    gapSize: number;
    get isLineBasicMaterial(): any;
    constructor(parameters: LineDashedMaterialParameters, globalUniforms: GlobalMaterialUniforms);
}
