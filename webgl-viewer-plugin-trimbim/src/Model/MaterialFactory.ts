import {
    Side, DoubleSide, FrontSide,
    RepeatWrapping,
    LineBasicMaterial, MaterialParameters,
    Texture, CanvasTexture,
    Vector2,
} from "three";
import { ClipPlane } from "../Tools/ClipPlane";
import {
    ViewerMeshMaterial,
    ViewerMeshMaterialParameters
} from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerMeshMaterial";
import { IAdd, IMetaMaterial, ObjectType } from "./ModelBuilderTypes";
import { Settings } from "@technology/webgl-viewer/dist/esnext/Viewer/Settings";
import {
    ViewerPointsMaterial,
    ViewerPointsMaterialParameters
} from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerPointsMaterial";
import { Trimble } from "../TrimBim_generated";
import { RenderingManager } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/RenderingManager";
import { toImage } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { getChecksum } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Checksum";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { TextStyle, TrimbimSettings } from "../interfaces";
import { ViewerMaterial } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerMaterial";

export class MaterialFactory {
    private materialHashes = new Map<number, SupportedMaterial>();      // hash -> material
    private materialsByModel = new Map<string, Set<number>>();          // modelId -> hash[]
    private textureByMaterial = new Map<string, Texture>();             // modelId+materialId -> Texture
    private _intersectingClipPlanes = false;
    private _loadingImagesCount: number = 0;

    constructor(
        private _clipPlanes: ClipPlane[],
        private _settings: Settings,
        private _trimbimSettings: TrimbimSettings,
        private _renderingManager: RenderingManager
    ) { }

    private forEachMaterial(callback: (mat: ViewerMaterial) => void): void {
        for (const material of this.materialHashes.values()) {
            const mat = material as ViewerMaterial;
            if (mat.isViewerMaterial) callback(mat);
        }
    }

    private forEachMeshMaterial(callback: (mat: ViewerMeshMaterial) => void): void {
        for (const material of this.materialHashes.values()) {
            const mat = material as ViewerMeshMaterial;
            if (mat.isViewerMeshMaterial) callback(mat);
        }
    }

    get intersectingClipPlanes(): boolean {
        return this._intersectingClipPlanes;
    }

    set intersectingClipPlanes(state: boolean) {
        this._intersectingClipPlanes = state;
        this.forEachMaterial(m => m.setIntersection(state));
    }

    public setMeshMaterialsSidedness(side: Side, ignoreTextured: boolean): void {
        this.forEachMeshMaterial(m => m.setSidedness(side, ignoreTextured));
    }

    public restoreMeshMaterialsSidedness(): void {
        this.forEachMeshMaterial(m => m.restoreOriginalSidedness());
    }

    private _toMaterialParameters(meta: IMetaMaterial): MaterialParameters {
        return {
            opacity: meta.opacity !== undefined ? meta.opacity : 1,
            transparent: meta.transparent,
            clippingPlanes: this._clipPlanes as any,
            clipIntersection: this.intersectingClipPlanes
        };
    }

    private _toMeshMaterialParameters(meta: IMetaMaterial, map: Texture): ViewerMeshMaterialParameters {
        const p = this._toMaterialParameters(meta);
        // for performance reasons, render mesh textures opaque by default
        if (this._trimbimSettings.transparentMeshTextures === undefined || this._trimbimSettings.transparentMeshTextures === false) p.transparent = p.opacity < 1;
        const mp = {
            color: meta.color,
            map: map,
            // Fbs.Sidedness.BackFace is rendered as FrontSide by design
            side: meta.side === Fbs.Sidedness.Double ? DoubleSide : FrontSide,
            // SketchUp has double-sided materials with different parameters on each side, those are converted to 2 layer geometry in trimbim
            isDoubleGeometryPart: meta.side === Fbs.Sidedness.BackFace || meta.side === Fbs.Sidedness.FrontFace,
        };
        return Object.assign(mp, p) as ViewerMeshMaterialParameters;
    }

    private createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const { metaMaterial, map } = parameters;
        const p = this._toMeshMaterialParameters(metaMaterial, map);
        return ViewerMeshMaterial.createSettingsAwareMaterial(this._settings, p, this._renderingManager.uniforms);
    }

    private createLineMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const { metaMaterial } = parameters;
        const p = Object.assign({color: metaMaterial.color}, this._toMaterialParameters(metaMaterial));
        return new LineBasicMaterial(p);
    }

    private createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const { metaMaterial, map, isAttenuated = false, text, textStyle } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true
        } as ViewerPointsMaterialParameters, this._toMaterialParameters(metaMaterial));

        if (text) {
            const textTexture = MaterialFactory.createTextTexture(text, textStyle, metaMaterial);
            p.map = textTexture.texture;
            p.transparent = true;
            p.useSizeBuffer = false;
            p.size = p.map.image.width / 2;
            p.offset = new Vector2();

            // Currently only supporting the 9 principal alignments. Defaulting to top-left.
            const alignment = (1 <= textStyle.alignment && textStyle.alignment <= 9) ?
                textStyle.alignment : Fbs.AlignmentType.LeftTop;
            const hAlign = (~~((alignment-1) / 3))*0.5;
            const vAlign = (~~((alignment-1) % 3))*0.5;
            p.offset.set(
                 p.size + textTexture.bbWidth * (-hAlign + textStyle.horizontalAlign),  // x-offset
                -p.size + textTexture.bbHeight * (vAlign - textStyle.verticalAlign)     // y-offset
            );
        }

        const pointMaterial = new ViewerPointsMaterial(p, this._renderingManager.uniforms);
        pointMaterial.sizeAttenuation = isAttenuated;

        return pointMaterial;
    }

    private static createTextTexture = (() => {
        return (text: string, textStyle: TextStyle, metaMaterial: IMetaMaterial): TextTexture => {

            // NB: canvas could be reused, but this requires that WebGLRenderer.compile() be called
            // after each Texture creation. Like below:
            // this.renderer.compile(this._api.scene, this._camera.value);
            const ctx = document.createElement('canvas').getContext('2d');

            const lineSpace = 1.2;
            const lines = text.split(/\r?\n/);
            const scaledSize = textStyle.size * 2;  // Required for retina displays
            const fontString = `${ scaledSize }px ${textStyle.font}`;
            ctx.font = fontString;
            const metrics = ctx.measureText(text);

            let lineHeight = scaledSize*lineSpace;
            let bbAscent = scaledSize;
            // Calculating the correct measures for exact BB alignment (not supported in FF & Edge):
            if ("actualBoundingBoxAscent" in metrics && "actualBoundingBoxDescent" in metrics) {
                bbAscent = metrics.actualBoundingBoxAscent;
                lineHeight = bbAscent + metrics.actualBoundingBoxDescent;
            }

            const height = scaledSize * 1.2 * (lines.length - 1) + lineHeight;

            let width = 0;
            for (const l of lines){
                const w = ctx.measureText(l).width;
                if (w > width) width = w;
            }

            ctx.canvas.width = Math.max(width, height);
            ctx.canvas.height = Math.max(width, height);
            ctx.font = fontString;
            ctx.fillStyle = "#" + (0x1000000 | (metaMaterial.color || 0)).toString(16).slice(-6);
            ctx.globalAlpha = !isNaN(metaMaterial.opacity) ? metaMaterial.opacity : 1;

            for (let i=0; i<lines.length; ++i) {
                ctx.fillText(lines[i], 0, bbAscent + i*scaledSize*lineSpace);
            }

            return {
                texture: new CanvasTexture(ctx.canvas),
                bbWidth: width,
                bbHeight: height,
            } as TextTexture;
        }
    })();

    isLoadingImages(): boolean {
        return this._loadingImagesCount > 0;
    }

    /**
     * Returns a viewer material (SupportedMaterial) corresponding to the given parameters.
     * The materials are cached and created lazily on demand.
     * @param materialId The TrimBim material ID (has to be unique within the given model)
     * @param meta The MetaMaterial describing the material
     * @param geometryAction The Add action
     */
    public getMaterial(materialId: number, meta: IMetaMaterial, geometryAction: IAdd): SupportedMaterial {
        const idObj = {
            modelId: geometryAction.modelId,
            metaMaterialId: materialId,
            objectType: geometryAction.objectType,
            text: geometryAction.text,
            textStyle: geometryAction.textStyle,
        } as IdObject;
        const hash = getChecksum(idObj);
        return this.queryCache(hash, meta, geometryAction);
    }

    private queryCache(hash: number, meta: IMetaMaterial, geometryAction: IAdd): SupportedMaterial {
        const modelId = geometryAction.modelId;

        // Cache hit: Just return
        if (this.materialHashes.has(hash)) return this.materialHashes.get(hash);

        // Cache miss: Generate the material, add to cache and return
        const material = this.generateMaterial(meta, geometryAction);
        this.materialHashes.set(hash, material);
        if (!this.materialsByModel.has(modelId)) this.materialsByModel.set(modelId, new Set<number>());
        this.materialsByModel.get(modelId).add(hash);
        return material;
    }

    private generateMaterial(meta: IMetaMaterial, action: IAdd): SupportedMaterial {
        const params: MaterialGenerationParameters = { metaMaterial: meta };
        if (meta.image !== undefined) {
            if (this.textureByMaterial.has(action.modelId + action.materialId)) {
                params.map = this.textureByMaterial.get(action.modelId + action.materialId);
            } else if (typeof meta.image === "number") {
                params.map = this.textureByMaterial.get(action.modelId + meta.image);
            } else {
                const texture = new Texture();
                this.textureByMaterial.set(action.modelId + action.materialId, texture);
                params.map = texture;
                texture.wrapS = RepeatWrapping;
                texture.wrapT = RepeatWrapping;

                this._loadingImagesCount++;
                toImage(new Blob([meta.image])).then(image => {
                    texture.image = image;
                    texture.needsUpdate = true;
                    this._renderingManager.redraw();
                    this._loadingImagesCount--;
                });
            }
        }
        params.isAttenuated = action.objectType === ObjectType.ATTENUATED_POINT;
        if (action.text) {
            params.text = action.text;
            params.textStyle = action.textStyle;
        }

        let material: SupportedMaterial;

        if (action.objectType === ObjectType.MESH) material = this.createMeshMaterial(params);
        else if (action.objectType === ObjectType.LINE) material = this.createLineMaterial(params);
        else material = this.createPointMaterial(params);
        return material;
    }

    public disposeModel(modelId: string): void {
        if (!this.materialsByModel.has(modelId)) return;
        const hashes = this.materialsByModel.get(modelId);
        for (const h of hashes) {
            this.materialHashes.get(h).dispose();
            this.materialHashes.delete(h);
        }
        this.materialsByModel.delete(modelId);
    }

}

type SupportedMaterial = ViewerMeshMaterial | LineBasicMaterial | ViewerPointsMaterial;

interface IdObject {
    modelId: string;
    metaMaterialId: number;
    objectType: ObjectType;
    text?: string;
    textStyle?: TextStyle;
}

interface MaterialGenerationParameters {
    metaMaterial: IMetaMaterial,
    map?: Texture,
    isAttenuated?: boolean,
    text?: string,
    textStyle?: TextStyle,
}

interface TextTexture {
    texture: Texture,
    bbWidth: number,
    bbHeight: number,
}
