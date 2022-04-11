import { Color, MaterialParameters, Texture, Vector2 } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";
import { WVMaterial } from "./WVMaterial";
export interface WVPointsMaterialParameters extends MaterialParameters {
    color?: Color | string | number;
    map?: Texture;
    size?: number;
    offset?: Vector2;
    sizeAttenuation?: boolean;
    useSizeBuffer?: boolean;
}
export declare class WVPointsMaterial extends WVMaterial {
    get isPointsMaterial(): boolean;
    offset: Vector2;
    sizeAttenuation: boolean;
    private _parameters;
    constructor(parameters: WVPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    clone(): this;
}
