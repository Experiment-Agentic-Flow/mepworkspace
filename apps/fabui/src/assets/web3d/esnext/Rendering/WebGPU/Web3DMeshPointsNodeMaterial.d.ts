import { GlobalMaterialUniforms } from "./../RenderingManager.js";
import { Web3DPointsMaterialParameters } from "../Web3DPointsMaterial.js";
import { Vector2 } from "three";
import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
export declare class Web3DMeshPointsNodeMaterial extends Web3DNodeMaterial {
    offset: Vector2;
    useSizeBuffer: boolean;
    usePointUv: boolean;
    redFormat: boolean;
    private _parameters;
    private _globalUniforms;
    constructor(parameters: Web3DPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    get sizeAttenuation(): boolean;
    set sizeAttenuation(value: boolean);
    clone(): this;
    private getVertexShader;
    private getFragmentShader;
}
