import { Side, LineBasicMaterial } from "three";
import { ClipPlane } from "../Tools/ClipPlane";
import { ViewerMeshMaterial } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerMeshMaterial";
import { IAdd, IMetaMaterial } from "./ModelBuilderTypes";
import { Settings } from "@technology/webgl-viewer/dist/esnext/Viewer/Settings";
import { ViewerPointsMaterial } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerPointsMaterial";
import { RenderingManager } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/RenderingManager";
import { TrimbimSettings } from "../interfaces";
export declare class MaterialFactory {
    private _clipPlanes;
    private _settings;
    private _trimbimSettings;
    private _renderingManager;
    private materialHashes;
    private materialsByModel;
    private textureByMaterial;
    private _intersectingClipPlanes;
    private _loadingImagesCount;
    constructor(_clipPlanes: ClipPlane[], _settings: Settings, _trimbimSettings: TrimbimSettings, _renderingManager: RenderingManager);
    private forEachMaterial;
    private forEachMeshMaterial;
    get intersectingClipPlanes(): boolean;
    set intersectingClipPlanes(state: boolean);
    setMeshMaterialsSidedness(side: Side, ignoreTextured: boolean): void;
    restoreMeshMaterialsSidedness(): void;
    private _toMaterialParameters;
    private _toMeshMaterialParameters;
    private createMeshMaterial;
    private createLineMaterial;
    private createPointMaterial;
    private static createTextTexture;
    isLoadingImages(): boolean;
    /**
     * Returns a viewer material (SupportedMaterial) corresponding to the given parameters.
     * The materials are cached and created lazily on demand.
     * @param materialId The TrimBim material ID (has to be unique within the given model)
     * @param meta The MetaMaterial describing the material
     * @param geometryAction The Add action
     */
    getMaterial(materialId: number, meta: IMetaMaterial, geometryAction: IAdd): SupportedMaterial;
    private queryCache;
    private generateMaterial;
    disposeModel(modelId: string): void;
}
declare type SupportedMaterial = ViewerMeshMaterial | LineBasicMaterial | ViewerPointsMaterial;
export {};
