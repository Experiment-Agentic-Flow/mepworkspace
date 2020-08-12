import { Color, ShaderMaterialParameters, Texture, Vector2, Side } from "three";
import { Settings } from "../Settings";
import { GlobalMaterialUniforms } from "./RenderingManager";
import { ViewerMaterial } from "./ViewerMaterial";
export interface ViewerMeshMaterialParameters extends ShaderMaterialParameters {
    color: Color | string | number;
    map?: Texture;
    attenuationFactors?: Vector2;
    isDoubleGeometryPart?: boolean;
}
export declare class ViewerMeshMaterial extends ViewerMaterial {
    readonly isViewerMeshMaterial: boolean;
    private readonly isDoubleGeometryPart;
    private readonly hasTexture;
    private readonly originalSide;
    get isPointsMaterial(): boolean;
    setSidedness(side: Side, ignoreTextured: boolean): void;
    restoreOriginalSidedness(): void;
    constructor(parameters: ViewerMeshMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
    static createSettingsAwareMaterial(settings: Settings, p: ViewerMeshMaterialParameters, globalUniforms: GlobalMaterialUniforms): ViewerMeshMaterial;
}
