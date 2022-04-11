import {
    DoubleSide,
    FrontSide,
    LinearFilter,
    LinearMipmapLinearFilter,
    LineDashedMaterialParameters, Material,
    MaterialParameters, MeshBasicMaterial,
    RepeatWrapping,
    Texture,
} from "three";
import {WVMeshMaterial, WVMeshMaterialParameters} from "@technology/webgl-viewer/dist/esnext/Rendering/WVMeshMaterial";
import {AddGeometryAction, ObjectType, SetBatchStateAction} from "./ModelBuilderTypes";
import {
    WVPointsMaterial,
    WVPointsMaterialParameters
} from "@technology/webgl-viewer/dist/esnext/Rendering/WVPointsMaterial";
import {RenderingManager} from "@technology/webgl-viewer/dist/esnext/Rendering/RenderingManager";
import {toImage} from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
import {Checksum} from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import {IMetaMaterial, LineStyle, Sidedness} from "../common";
import {WVMaterial} from "@technology/webgl-viewer/dist/esnext/Rendering/WVMaterial";
import {WVLineMaterial} from "@technology/webgl-viewer/dist/esnext/Rendering/WVLineMaterial";
import {WVCamera} from "@technology/webgl-viewer/dist/esnext/Rendering/WVCamera";
import {SettingsDispatcher} from "@technology/webgl-viewer/dist/esnext/SettingsDispatcher";
import {Settings} from "@technology/webgl-viewer/dist/esnext/common";
import {disposeImage} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {TextureType} from "../TrimBim_generated";
import {LODLevel} from "../GeometryEngine/LODingGeometryManager";

export class MaterialFactory {
    private materialByHash = new Map<number, SupportedMaterial>();      // hash -> material
    private hashesByModelId = new Map<string, Set<number>>();           // modelId -> hash[]
    private modelClipping = new Map<string, boolean>();
    private textures = new Map<string, Map<number, Texture>>();         // modelId -> textureId -> Texture
    private _intersectingClipPlanes = false;
    private _loadingImagesCount: number = 0;
    private lastTextTextureId = -1;
    private checksum = new Checksum();
    private canvasContext2D: CanvasRenderingContext2D;
    private clipPlaneCutsEnabled = false;
    private readonly hoverMaterial: MeshBasicMaterial;

    constructor(
        protected _settingsDispatcher: SettingsDispatcher<Settings>,
        protected _renderingManager: RenderingManager,
        protected camera: WVCamera,
    ) {
        const canvas = document.createElement("canvas") as HTMLCanvasElement;
        canvas.width = 3;
        canvas.height = 3;
        this.canvasContext2D = canvas.getContext("2d");

        this.hoverMaterial = new MeshBasicMaterial({
            color: _settingsDispatcher.settings.hoverColor,
            transparent: true,
            opacity: 0.1,
            depthWrite: false,
            side: DoubleSide
        });
        this.hoverMaterial.clippingPlanes = this._renderingManager.clippingPlanes;
    }

    private forEachMaterial(callback: (mat: WVMaterial) => void): void {
        for (const material of this.materialByHash.values()) {
            const mat = material as WVMaterial;
            if (mat.isWVMaterial) callback(mat);
        }
    }

    private forEachMeshMaterial(callback: (mat: WVMeshMaterial) => void): void {
        for (const material of this.materialByHash.values()) {
            const mat = material as WVMeshMaterial;
            if (mat.isWVMeshMaterial) callback(mat);
        }
    }

    get intersectingClipPlanes(): boolean {
        return this._intersectingClipPlanes;
    }

    set intersectingClipPlanes(state: boolean) {
        this._intersectingClipPlanes = state;
        this.forEachMaterial(m => m.setIntersection(state));
    }

    public enableClipPlaneCuts(): void {
        this.clipPlaneCutsEnabled = true;
        this.forEachMeshMaterial(m => m.enableCuts());
    }

    public disableClipPlaneCuts(): void {
        this.clipPlaneCutsEnabled = false;
        this.forEachMeshMaterial(m => m.disableCuts());
    }

    public setMaterialClipping(modelId: string, isClippble: boolean): void {
        this.modelClipping.set(modelId, isClippble);
        const hashes = this.hashesByModelId.get(modelId);
        if (!hashes) return;
        hashes.forEach(h =>
            isClippble ? (this.materialByHash.get(h) as WVMaterial).clippingPlanes = this._renderingManager.clippingPlanes
                : (this.materialByHash.get(h) as WVMaterial).clippingPlanes = []
        );
    }

    protected _toMaterialParameters(meta: IMetaMaterial): MaterialParameters {
        const opacity = meta.opacity !== undefined ? meta.opacity : 1;
        return {
            opacity: opacity,
            transparent: meta.transparent || opacity < 1, // make easier to use opacity parameter
            clippingPlanes: this._renderingManager.clippingPlanes,
            clipIntersection: this.intersectingClipPlanes
        };
    }

    protected _toMeshMaterialParameters(meta: IMetaMaterial, map: Texture, instancing: boolean): WVMeshMaterialParameters {
        const p = this._toMaterialParameters(meta);
        const mp = {
            color: meta.color,
            map: map,
            // Sidedness.BackFace is rendered as FrontSide by design
            side: meta.side === Sidedness.Double ? DoubleSide : FrontSide,
            // SketchUp has double-sided materials with different parameters on each side, those are converted to 2 layer geometry in trimbim
            isDoubleGeometryPart: meta.side === Sidedness.BackFace || meta.side === Sidedness.FrontFace,
            instancing: instancing,
            physical: {
                metalness: meta.metalness,
                roughness: meta.roughness
            }
        };
        return Object.assign(mp, p) as WVMeshMaterialParameters;
    }

    protected createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        const mat = WVMeshMaterial.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, this.camera, p);
        if (this.clipPlaneCutsEnabled) mat.enableCuts();
        return mat;
    }

    protected createLineMaterial(parameters: MaterialGenerationParameters, lodLevel: LODLevel): SupportedMaterial {
        const { metaMaterial } = parameters;
        // make color slightly darker for line lods to make transition from meshes with dark edge lines look smoother
        const color = lodLevel === LODLevel.Line ? metaMaterial.color.clone().multiplyScalar(this._settingsDispatcher.settings.renderEdges ? 0.6 : 0.85) : metaMaterial.color;
        const p = Object.assign({
            color: color
        }, this._toMaterialParameters(metaMaterial)) as LineDashedMaterialParameters;

        if (metaMaterial.lineStyle !== LineStyle.Normal && metaMaterial.lineStyle !== undefined) {
            // All other line styles are treated as dashed (TODO: Add support for all other line styles)
            p.dashSize = 1;
            p.gapSize = 0.5;
            p.scale = 1;
        }
        return new WVLineMaterial(p, this._renderingManager.uniforms);
    }

    protected createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true
        } as WVPointsMaterialParameters, this._toMaterialParameters(metaMaterial));

        // override by generated texture
        if (transparent !== undefined) p.transparent = transparent;

        const pointMaterial = new WVPointsMaterial(p, this._renderingManager.uniforms);
        pointMaterial.sizeAttenuation = isAttenuated;

        return pointMaterial;
    }

    isLoadingImages(): boolean {
        return this._loadingImagesCount > 0;
    }

    /**
     * Returns a viewer material (SupportedMaterial) corresponding to the given parameters.
     * The materials are cached and created lazily on demand.
     * @param action The Add action corresponding to the material request
     * @param meta The MetaMaterial describing the material
     */
    public getMaterial(action: AddGeometryAction | SetBatchStateAction, meta: IMetaMaterial): SupportedMaterial {
        this.checksum
            .clear()
            .add(action.modelId)
            .add(action.objectType)
            .add(meta)
            .add(action.textureId)
            .add((action as any).templateId !== undefined); // gpu instancing

        return this.queryCache(this.checksum.get(), meta, action);
    }

    private queryCache(hash: number, meta: IMetaMaterial, action: AddGeometryAction | SetBatchStateAction): SupportedMaterial {
        const modelId = action.modelId;

        // Cache hit: Just return
        if (this.materialByHash.has(hash)) return this.materialByHash.get(hash);

        // Cache miss: Generate the material, add to cache and return
        const material = this.generateMaterial(meta, action);
        if (this.modelClipping.has(action.modelId) && !this.modelClipping.get(action.modelId)) material.clippingPlanes = [];
        this.materialByHash.set(hash, material);
        if (!this.hashesByModelId.has(modelId)) this.hashesByModelId.set(modelId, new Set<number>());
        this.hashesByModelId.get(modelId).add(hash);
        return material;
    }

    private generateMaterial(meta: IMetaMaterial, action: AddGeometryAction | SetBatchStateAction): SupportedMaterial {
        const params: MaterialGenerationParameters = { metaMaterial: meta };

        let textureId = meta.textureId;
        if (action.textureId !== undefined) {
            // generated texture (text texture)
            textureId = action.textureId;
            params.transparent = true; // text texture always transparent
        }
        if (textureId !== undefined)
            params.map = this.textures.get(action.modelId).get(textureId);
        params.isAttenuated = action.objectType === ObjectType.ATTENUATED_POINT;
        params.instancing = (action as any).templateId !== undefined;

        if (action.objectType === ObjectType.MESH) return this.createMeshMaterial(params);
        else if (action.objectType === ObjectType.LINE) return this.createLineMaterial(params, action.lodLevel);
        else return this.createPointMaterial(params);
    }

    private addModelTexture(modelId: string, textureId: number, texture: Texture): void {
        let modelTextures = this.textures.get(modelId);
        if (!modelTextures) {
            modelTextures = new Map();
            this.textures.set(modelId, modelTextures);
        }
        modelTextures.set(textureId, texture);
    }

    async addTexture(modelId: string, textureId: number, image: Int8Array, imageFormat: TextureType): Promise<boolean> {
        const texture = new Texture();
        texture.wrapS = RepeatWrapping;
        texture.wrapT = RepeatWrapping;
        texture.generateMipmaps = true;
        texture.anisotropy = 6;
        texture.magFilter = LinearFilter;
        texture.minFilter = LinearMipmapLinearFilter;
        this.addModelTexture(modelId, textureId, texture);

        this._loadingImagesCount++;
        const img = await toImage(new Blob([image]));

        texture.image = img;
        texture.needsUpdate = true;
        texture.onUpdate = disposeImage;
        this._renderingManager.redraw();
        this._loadingImagesCount--;

        // Jpeg is never transparent
        return imageFormat !== TextureType.JPeg && this.isTransparent(img);
    }

    isTransparent(img: ImageBitmap | HTMLImageElement): boolean {
        this.canvasContext2D.clearRect(0, 0, 3, 3);
        this.canvasContext2D.drawImage(img, 0, 0, 3, 3);
        const data = this.canvasContext2D.getImageData(0, 0, 3, 3).data;
        let t = false;
        for (let i = 3; i < data.length; i += 4)
            t = t || data[i] < 255;
        return t;
    }

    addTextTexture(modelId: string, texture: Texture): number {
        const textureId = this.lastTextTextureId--;
        this.addModelTexture(modelId, textureId, texture);
        return textureId;
    }

    toMaterialArray(material: Material): Material | Material[] {
        return [material, this.hoverMaterial];
    }

    disposeModel(modelId: string): void {
        const hashes = this.hashesByModelId.get(modelId);
        if (hashes) {
            for (const h of hashes) {
                this.materialByHash.get(h).dispose();
                this.materialByHash.delete(h);
            }
            this.hashesByModelId.delete(modelId);
        }

        const textures = this.textures.get(modelId);
        if (textures) {
            for (const t of textures.values())
                t.dispose();
            this.textures.delete(modelId);
        }
    }

}

export type SupportedMaterial = WVMeshMaterial | WVLineMaterial | WVPointsMaterial;

export interface MaterialGenerationParameters {
    metaMaterial: IMetaMaterial;
    map?: Texture;
    transparent?: boolean;
    isAttenuated?: boolean;
    instancing?: boolean;
}
