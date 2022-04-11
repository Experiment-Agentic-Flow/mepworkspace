import { ShaderMaterial, ShaderMaterialParameters } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";
export declare class DepthPeelingMaterial extends ShaderMaterial {
    readonly isDepthPeelingMaterial = true;
    protected _globalUniforms: GlobalMaterialUniforms;
    origTransparent: boolean;
    private readonly origOpacity;
    get transparent(): boolean;
    set transparent(v: boolean);
    protected updateTransparency(): void;
    constructor(parameters: ShaderMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
}
