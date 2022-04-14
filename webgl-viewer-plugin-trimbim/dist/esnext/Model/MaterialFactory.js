import { DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshBasicMaterial, RepeatWrapping, Texture, } from "three";
import { WVMeshMaterial } from "@technology/webgl-viewer/dist/esnext/Rendering/WVMeshMaterial";
import { WVPointsMaterial } from "@technology/webgl-viewer/dist/esnext/Rendering/WVPointsMaterial";
import { toImage } from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
import { Checksum } from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import { LineStyle, Sidedness } from "../common";
import { WVLineMaterial } from "@technology/webgl-viewer/dist/esnext/Rendering/WVLineMaterial";
import { disposeImage } from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import { TextureType } from "../TrimBim_generated";
import { LODLevel } from "../GeometryEngine/LODingGeometryManager";
export class MaterialFactory {
    constructor(_settingsDispatcher, _renderingManager, camera) {
        this._settingsDispatcher = _settingsDispatcher;
        this._renderingManager = _renderingManager;
        this.camera = camera;
        this.materialByHash = new Map(); // hash -> material
        this.hashesByModelId = new Map(); // modelId -> hash[]
        this.modelClipping = new Map();
        this.textures = new Map(); // modelId -> textureId -> Texture
        this._intersectingClipPlanes = false;
        this._loadingImagesCount = 0;
        this.lastTextTextureId = -1;
        this.checksum = new Checksum();
        this.clipPlaneCutsEnabled = false;
        const canvas = document.createElement("canvas");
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
    forEachMaterial(callback) {
        for (const material of this.materialByHash.values()) {
            const mat = material;
            if (mat.isWVMaterial)
                callback(mat);
        }
    }
    forEachMeshMaterial(callback) {
        for (const material of this.materialByHash.values()) {
            const mat = material;
            if (mat.isWVMeshMaterial)
                callback(mat);
        }
    }
    get intersectingClipPlanes() {
        return this._intersectingClipPlanes;
    }
    set intersectingClipPlanes(state) {
        this._intersectingClipPlanes = state;
        this.forEachMaterial(m => m.setIntersection(state));
    }
    enableClipPlaneCuts() {
        this.clipPlaneCutsEnabled = true;
        this.forEachMeshMaterial(m => m.enableCuts());
    }
    disableClipPlaneCuts() {
        this.clipPlaneCutsEnabled = false;
        this.forEachMeshMaterial(m => m.disableCuts());
    }
    setMaterialClipping(modelId, isClippble) {
        this.modelClipping.set(modelId, isClippble);
        const hashes = this.hashesByModelId.get(modelId);
        if (!hashes)
            return;
        hashes.forEach(h => isClippble ? this.materialByHash.get(h).clippingPlanes = this._renderingManager.clippingPlanes
            : this.materialByHash.get(h).clippingPlanes = []);
    }
    _toMaterialParameters(meta) {
        const opacity = meta.opacity !== undefined ? meta.opacity : 1;
        return {
            opacity: opacity,
            transparent: meta.transparent || opacity < 1,
            clippingPlanes: this._renderingManager.clippingPlanes,
            clipIntersection: this.intersectingClipPlanes
        };
    }
    _toMeshMaterialParameters(meta, map, instancing) {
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
        return Object.assign(mp, p);
    }
    createMeshMaterial(parameters) {
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        const mat = WVMeshMaterial.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, this.camera, p);
        if (this.clipPlaneCutsEnabled)
            mat.enableCuts();
        return mat;
    }
    createLineMaterial(parameters, lodLevel) {
        const { metaMaterial } = parameters;
        // make color slightly darker for line lods to make transition from meshes with dark edge lines look smoother
        const color = lodLevel === LODLevel.Line ? metaMaterial.color.clone().multiplyScalar(this._settingsDispatcher.settings.renderEdges ? 0.6 : 0.85) : metaMaterial.color;
        const p = Object.assign({
            color: color
        }, this._toMaterialParameters(metaMaterial));
        if (metaMaterial.lineStyle !== LineStyle.Normal && metaMaterial.lineStyle !== undefined) {
            // All other line styles are treated as dashed (TODO: Add support for all other line styles)
            p.dashSize = 1;
            p.gapSize = 0.5;
            p.scale = 1;
        }
        return new WVLineMaterial(p, this._renderingManager.uniforms);
    }
    createPointMaterial(parameters) {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true
        }, this._toMaterialParameters(metaMaterial));
        // override by generated texture
        if (transparent !== undefined)
            p.transparent = transparent;
        const pointMaterial = new WVPointsMaterial(p, this._renderingManager.uniforms);
        pointMaterial.sizeAttenuation = isAttenuated;
        return pointMaterial;
    }
    isLoadingImages() {
        return this._loadingImagesCount > 0;
    }
    /**
     * Returns a viewer material (SupportedMaterial) corresponding to the given parameters.
     * The materials are cached and created lazily on demand.
     * @param action The Add action corresponding to the material request
     * @param meta The MetaMaterial describing the material
     */
    getMaterial(action, meta) {
        this.checksum
            .clear()
            .add(action.modelId)
            .add(action.objectType)
            .add(meta)
            .add(action.textureId)
            .add(action.templateId !== undefined); // gpu instancing
        return this.queryCache(this.checksum.get(), meta, action);
    }
    queryCache(hash, meta, action) {
        const modelId = action.modelId;
        // Cache hit: Just return
        if (this.materialByHash.has(hash))
            return this.materialByHash.get(hash);
        // Cache miss: Generate the material, add to cache and return
        const material = this.generateMaterial(meta, action);
        if (this.modelClipping.has(action.modelId) && !this.modelClipping.get(action.modelId))
            material.clippingPlanes = [];
        this.materialByHash.set(hash, material);
        if (!this.hashesByModelId.has(modelId))
            this.hashesByModelId.set(modelId, new Set());
        this.hashesByModelId.get(modelId).add(hash);
        return material;
    }
    generateMaterial(meta, action) {
        const params = { metaMaterial: meta };
        let textureId = meta.textureId;
        if (action.textureId !== undefined) {
            // generated texture (text texture)
            textureId = action.textureId;
            params.transparent = true; // text texture always transparent
        }
        if (textureId !== undefined)
            params.map = this.textures.get(action.modelId).get(textureId);
        params.isAttenuated = action.objectType === 3 /* ATTENUATED_POINT */;
        params.instancing = action.templateId !== undefined;
        if (action.objectType === 0 /* MESH */)
            return this.createMeshMaterial(params);
        else if (action.objectType === 1 /* LINE */)
            return this.createLineMaterial(params, action.lodLevel);
        else
            return this.createPointMaterial(params);
    }
    addModelTexture(modelId, textureId, texture) {
        let modelTextures = this.textures.get(modelId);
        if (!modelTextures) {
            modelTextures = new Map();
            this.textures.set(modelId, modelTextures);
        }
        modelTextures.set(textureId, texture);
    }
    async addTexture(modelId, textureId, image, imageFormat) {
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
    isTransparent(img) {
        this.canvasContext2D.clearRect(0, 0, 3, 3);
        this.canvasContext2D.drawImage(img, 0, 0, 3, 3);
        const data = this.canvasContext2D.getImageData(0, 0, 3, 3).data;
        let t = false;
        for (let i = 3; i < data.length; i += 4)
            t = t || data[i] < 255;
        return t;
    }
    addTextTexture(modelId, texture) {
        const textureId = this.lastTextTextureId--;
        this.addModelTexture(modelId, textureId, texture);
        return textureId;
    }
    toMaterialArray(material) {
        return [material, this.hoverMaterial];
    }
    disposeModel(modelId) {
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
//# sourceMappingURL=MaterialFactory.js.map