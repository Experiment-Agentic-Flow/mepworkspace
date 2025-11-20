import { Vector2 } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager.js";
import { Web3DPointsMaterialParameters } from "./Web3DPointsMaterial.js";
import { Web3DMaterial } from "./Web3DMaterial.js";
export declare class Web3DMeshPointsMaterial extends Web3DMaterial {
    get isPointsMaterial(): boolean;
    offset: Vector2;
    sizeAttenuation: boolean;
    get size(): number;
    private set xrEnabled(value);
    private get xrEnabled();
    private _parameters;
    constructor(parameters: Web3DPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    clone(): this;
}
