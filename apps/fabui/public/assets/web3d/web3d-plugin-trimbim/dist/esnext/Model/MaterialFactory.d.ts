import { Color, Material, MaterialParameters, Texture, Vector4 } from "three";
import { Web3DMeshMaterial, Web3DMeshMaterialParameters } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshMaterial.js";
import { AddGeometryAction, SetBatchStateAction } from "./ModelBuilderTypes.js";
import { RenderingManager } from "@technology/web3d/dist/esnext/Rendering/RenderingManager.js";
import { IMetaMaterial } from "../public-interfaces.js";
import { Web3DCamera } from "@technology/web3d/dist/esnext/Rendering/Web3DCamera.js";
import { SettingsDispatcher } from "@technology/web3d/dist/esnext/SettingsDispatcher.js";
import { Settings } from "@technology/web3d/dist/esnext/common.js";
import { Web3DLineMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DLineMaterial.js";
import { Web3DMeshPointsMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshPointsMaterial.js";
import { type Web3DMeshNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshNodeMaterial.js";
import { type LineBasicNodeMaterial } from "three/src/Three.WebGPU.js";
import { type Web3DMeshPointsNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshPointsNodeMaterial.js";
export declare class MaterialFactory {
    protected _settingsDispatcher: SettingsDispatcher<Settings>;
    protected _renderingManager: RenderingManager;
    protected camera: Web3DCamera;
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
    private forceDoubleSideEnabled;
    private readonly hoverMaterial;
    constructor(_settingsDispatcher: SettingsDispatcher<Settings>, _renderingManager: RenderingManager, camera: Web3DCamera);
    private forEachMaterial;
    private forEachMeshMaterial;
    get intersectingClipPlanes(): boolean;
    set intersectingClipPlanes(state: boolean);
    enableClipPlaneCuts(): void;
    disableClipPlaneCuts(): void;
    private updateForceDoubleSide;
    setMaterialClipping(modelId: string, isClippble: boolean): void;
    protected _toMaterialParameters(meta: IMetaMaterial): MaterialParameters;
    protected _toMeshMaterialParameters(meta: IMetaMaterial, map: Texture, instancing: boolean): Web3DMeshMaterialParameters;
    protected createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    protected createLineMaterial(parameters: MaterialGenerationParameters, action: AddGeometryAction | SetBatchStateAction): SupportedMaterial;
    protected getLineColor(metaMaterial: IMetaMaterial, action: AddGeometryAction | SetBatchStateAction): Color;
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
    addTexture(modelId: string, textureId: number, image: Int8Array): Promise<boolean>;
    protected createEmptyTexture(): Texture;
    getAverageColor(img: ImageBitmap | HTMLImageElement): Vector4;
    addTextTexture(modelId: string, texture: Texture): number;
    toMaterialArray(material: Material): Material | Material[];
    disposeModel(modelId: string): void;
}
export type SupportedMaterial = Web3DMeshMaterial | Web3DLineMaterial | Web3DMeshPointsMaterial | Web3DMeshNodeMaterial | LineBasicNodeMaterial | Web3DMeshPointsNodeMaterial;
export interface MaterialGenerationParameters {
    metaMaterial: IMetaMaterial;
    map?: Texture;
    transparent?: boolean;
    isAttenuated?: boolean;
    instancing?: boolean;
}
