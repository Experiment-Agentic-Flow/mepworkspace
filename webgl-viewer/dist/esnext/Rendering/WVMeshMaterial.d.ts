import { Color, ShaderMaterialParameters, Texture } from "three";
import { GlobalMaterialUniforms, RenderingManager } from "./RenderingManager";
import { WVMaterial } from "./WVMaterial";
import { WVCamera } from "./WVCamera";
import { Settings } from "../common";
import { SettingsDispatcher } from "../SettingsDispatcher";
export interface WVMeshMaterialParameters extends ShaderMaterialParameters {
    color: Color | string | number;
    map?: Texture;
    phong?: PhongSetting;
    physical?: PhysicalSetting;
    isDoubleGeometryPart?: boolean;
    outputNormalEdgeBuffer?: boolean;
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
export declare class WVMeshMaterial extends WVMaterial {
    readonly isWVMeshMaterial: boolean;
    private readonly isDoubleGeometryPart;
    private readonly hasTexture;
    private readonly originalSide;
    get isPointsMaterial(): boolean;
    get envMap(): Texture;
    enableCuts(): void;
    disableCuts(): void;
    set outputNormalEdgeBuffer(value: boolean);
    get vertexInterpolation(): boolean;
    set vertexInterpolation(value: boolean);
    constructor(parameters: WVMeshMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
    static createSettingsAwareMaterial(settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager, camera: WVCamera, p: WVMeshMaterialParameters): WVMeshMaterial;
}
