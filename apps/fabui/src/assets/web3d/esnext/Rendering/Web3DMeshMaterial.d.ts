import { Color, ShaderMaterialParameters, Texture } from "three";
import { GlobalMaterialUniforms, RenderingManager } from "./RenderingManager.js";
import { Web3DMaterial } from "./Web3DMaterial.js";
import { Settings } from "../common.js";
import { SettingsDispatcher } from "../SettingsDispatcher.js";
export interface Web3DMeshMaterialParameters extends ShaderMaterialParameters {
    color: Color | string | number;
    map?: Texture;
    phong?: PhongSetting;
    physical?: PhysicalSetting;
    isDoubleGeometryPart?: boolean;
    id?: number;
    outputNormalEdgeBuffer?: boolean;
    renderEdges?: boolean;
    preciseEdges?: boolean;
    vertexInterpolation?: boolean;
    instancing?: boolean;
}
export interface PhongSetting {
    ambient: number;
    intensity: number;
    specular: number;
    specularHardness: number;
}
export interface PhysicalSetting {
    metalness: number;
    roughness: number;
}
export declare const defaultPhong: PhongSetting;
export declare const darkModePhong: PhongSetting;
export declare class Web3DMeshMaterial extends Web3DMaterial {
    readonly isWVMeshMaterial: boolean;
    private readonly isDoubleGeometryPart;
    private readonly originalSide;
    get isPointsMaterial(): boolean;
    get envMap(): Texture;
    set map(value: Texture);
    enableForceDoubleSide(): void;
    disableForceDoubleSide(): void;
    set outputNormalEdgeBuffer(value: boolean);
    get outputNormalEdgeBuffer(): boolean;
    set renderEdges(value: boolean);
    get renderEdges(): boolean;
    set preciseEdges(value: boolean);
    get preciseEdges(): boolean;
    get vertexInterpolation(): boolean;
    set vertexInterpolation(value: boolean);
    constructor(parameters: Web3DMeshMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
    static createSettingsAwareMaterial(settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager, p: Web3DMeshMaterialParameters): Web3DMeshMaterial;
}
