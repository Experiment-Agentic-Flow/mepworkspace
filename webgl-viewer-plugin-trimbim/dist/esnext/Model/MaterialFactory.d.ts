import { Material, MaterialParameters, Texture } from "three";
import { WVMeshMaterial, WVMeshMaterialParameters } from "@technology/webgl-viewer/dist/esnext/Rendering/WVMeshMaterial";
import { AddGeometryAction, SetBatchStateAction } from "./ModelBuilderTypes";
import { WVPointsMaterial } from "@technology/webgl-viewer/dist/esnext/Rendering/WVPointsMaterial";
import { RenderingManager } from "@technology/webgl-viewer/dist/esnext/Rendering/RenderingManager";
import { IMetaMaterial } from "../common";
import { WVLineMaterial } from "@technology/webgl-viewer/dist/esnext/Rendering/WVLineMaterial";
import { WVCamera } from "@technology/webgl-viewer/dist/esnext/Rendering/WVCamera";
import { SettingsDispatcher } from "@technology/webgl-viewer/dist/esnext/SettingsDispatcher";
import { Settings } from "@technology/webgl-viewer/dist/esnext/common";
import { TextureType } from "../TrimBim_generated";
import { LODLevel } from "../GeometryEngine/LODingGeometryManager";
export declare class MaterialFactory {
    protected _settingsDispatcher: SettingsDispatcher<Settings>;
    protected _renderingManager: RenderingManager;
    protected camera: WVCamera;
    private materialByHash;
    private hashesByModelId;
    private modelClipping;
    private textures;
    private _intersectingClipPlanes;
    private _loadingImagesCount;
    private lastTextTextureId;
    private checksum;
    private canvasContext2D;
    private clipPlaneCutsEnabled;
    private readonly hoverMaterial;
    constructor(_settingsDispatcher: SettingsDispatcher<Settings>, _renderingManager: RenderingManager, camera: WVCamera);
    private forEachMaterial;
    private forEachMeshMaterial;
    get intersectingClipPlanes(): boolean;
    set intersectingClipPlanes(state: boolean);
    enableClipPlaneCuts(): void;
    disableClipPlaneCuts(): void;
    setMaterialClipping(modelId: string, isClippble: boolean): void;
    protected _toMaterialParameters(meta: IMetaMaterial): MaterialParameters;
    protected _toMeshMaterialParameters(meta: IMetaMaterial, map: Texture, instancing: boolean): WVMeshMaterialParameters;
    protected createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    protected createLineMaterial(parameters: MaterialGenerationParameters, lodLevel: LODLevel): SupportedMaterial;
    protected createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    isLoadingImages(): boolean;
    /**
     * Returns a viewer material (SupportedMaterial) corresponding to the given parameters.
     * The materials are cached and created lazily on demand.
     * @param action The Add action corresponding to the material request
     * @param meta The MetaMaterial describing the material
     */
    getMaterial(action: AddGeometryAction | SetBatchStateAction, meta: IMetaMaterial): SupportedMaterial;
    private queryCache;
    private generateMaterial;
    private addModelTexture;
    addTexture(modelId: string, textureId: number, image: Int8Array, imageFormat: TextureType): Promise<boolean>;
    isTransparent(img: ImageBitmap | HTMLImageElement): boolean;
    addTextTexture(modelId: string, texture: Texture): number;
    toMaterialArray(material: Material): Material | Material[];
    disposeModel(modelId: string): void;
}
export declare type SupportedMaterial = WVMeshMaterial | WVLineMaterial | WVPointsMaterial;
export interface MaterialGenerationParameters {
    metaMaterial: IMetaMaterial;
    map?: Texture;
    transparent?: boolean;
    isAttenuated?: boolean;
    instancing?: boolean;
}
