import { Color, MaterialParameters, Texture, Vector2 } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager.js";
import { Web3DMaterial } from "./Web3DMaterial.js";
export interface Web3DPointsMaterialParameters extends MaterialParameters {
    color?: Color | string | number;
    map?: Texture;
    size?: number;
    offset?: Vector2;
    sizeAttenuation?: boolean;
    useTexture?: boolean;
    usePointUv?: boolean;
    useSizeBuffer?: boolean;
    useRotationBuffer?: boolean;
    flipY?: boolean;
}
/**
 * @deprecated Use Web3DMeshPointsMaterial instead
 */
export declare class Web3DPointsMaterial extends Web3DMaterial {
    get isPointsMaterial(): boolean;
    offset: Vector2;
    sizeAttenuation: boolean;
    private _parameters;
    constructor(parameters: Web3DPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    clone(): this;
}
