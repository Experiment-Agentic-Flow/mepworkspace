import { ShaderMaterial, ShaderMaterialParameters } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager.js";
export declare class DepthPeelingMaterial extends ShaderMaterial {
    readonly isDepthPeelingMaterial = true;
    protected _globalUniforms: GlobalMaterialUniforms;
    origTransparent: boolean;
    private origOpacity;
    get transparent(): boolean;
    set transparent(v: boolean);
    get opacity(): number;
    set opacity(v: number);
    protected updateTransparency(): void;
    constructor(parameters: ShaderMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
}
