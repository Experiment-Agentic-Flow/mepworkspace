import { Color, MaterialParameters, Texture, Vector2 } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";
import { ViewerMaterial } from "./ViewerMaterial";
export interface ViewerPointsMaterialParameters extends MaterialParameters {
    color?: Color | string | number;
    map?: Texture;
    size?: number;
    offset?: Vector2;
    sizeAttenuation?: boolean;
    useSizeBuffer?: boolean;
}
export declare class ViewerPointsMaterial extends ViewerMaterial {
    get isPointsMaterial(): boolean;
    offset: Vector2;
    sizeAttenuation: boolean;
    constructor(parameters: ViewerPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms);
}
