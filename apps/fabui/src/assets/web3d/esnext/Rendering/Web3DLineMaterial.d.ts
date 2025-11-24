import { Vector2 } from "three";
import { LineMaterialParameters } from "three/examples/jsm/lines/LineMaterial.js";
import { Web3DMaterial } from "./Web3DMaterial.js";
import { GlobalMaterialUniforms } from "./RenderingManager.js";
export interface Web3DLineMaterialParameters extends LineMaterialParameters {
    outputNormalEdgeBuffer?: boolean;
}
export declare class Web3DLineMaterial extends Web3DMaterial {
    isLineMaterial: boolean;
    get isLineBasicMaterial(): any;
    private _parameters;
    constructor(parameters: Web3DLineMaterialParameters, globalUniforms: GlobalMaterialUniforms);
    get hasVisibilityAttribute(): boolean;
    set hasVisibilityAttribute(value: boolean);
    set outputNormalEdgeBuffer(value: boolean);
    get outputNormalEdgeBuffer(): boolean;
    get widthWorldUnits(): boolean;
    set widthWorldUnits(value: boolean);
    get dashWorldUnits(): boolean;
    set dashWorldUnits(value: boolean);
    get linewidth(): number;
    set linewidth(value: number);
    get dashed(): boolean;
    get dashes(): number[];
    set dashes(value: number[]);
    get opacity(): number;
    set opacity(value: number);
    get resolution(): Vector2;
    set resolution(value: Vector2);
    get alphaToCoverage(): boolean;
    set alphaToCoverage(value: boolean);
    clone(): this;
}
