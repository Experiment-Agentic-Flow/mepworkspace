import { Color, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshBasicMaterial, RepeatWrapping, Texture, Vector4, } from "three";
import { Web3DMeshMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshMaterial.js";
import { toImage } from "@technology/web3d/dist/esnext/Helpers/utils.js";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
import { LineStyle, Sidedness } from "../public-interfaces.js";
import { disposeImage } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { Web3DLineMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DLineMaterial.js";
import { Web3DMeshPointsMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshPointsMaterial.js";
export class MaterialFactory {
    _settingsDispatcher;
    _renderingManager;
    camera;
    materialByHash = new Map(); // hash -> material
    hashesByModelId = new Map(); // modelId -> hash[]
    modelClipping = new Map();
    textures = new Map(); // modelId -> textureId -> texture,averageColor
    _intersectingClipPlanes = false;
    _loadingImagesCount = 0;
    lastTextTextureId = -1;
    checksum = new Checksum();
    canvasContext2D;
    clipPlaneCutsEnabled = false;
    forceDoubleSideEnabled = false;
    hoverMaterial;
    constructor(_settingsDispatcher, _renderingManager, camera) {
        this._settingsDispatcher = _settingsDispatcher;
        this._renderingManager = _renderingManager;
        this.camera = camera;
        const canvas = document.createElement("canvas");
        canvas.width = 3;
        canvas.height = 3;
        this.canvasContext2D = canvas.getContext("2d", { willReadFrequently: true });
        this.hoverMaterial = new MeshBasicMaterial({
            color: _settingsDispatcher.settings.hoverColor,
            transparent: true,
            opacity: 0.1,
            depthWrite: false,
            side: DoubleSide
        });
        this.hoverMaterial.clippingPlanes = this._renderingManager.clippingPlanes;
        _settingsDispatcher.subscribe("forceDoubleSideMaterials", force => {
            this.forceDoubleSideEnabled = force;
            this.updateForceDoubleSide();
        });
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
        this.updateForceDoubleSide();
    }
    disableClipPlaneCuts() {
        this.clipPlaneCutsEnabled = false;
        this.updateForceDoubleSide();
    }
    updateForceDoubleSide() {
        if (this.clipPlaneCutsEnabled || this.forceDoubleSideEnabled)
            this.forEachMeshMaterial(m => m.enableForceDoubleSide());
        else
            this.forEachMeshMaterial(m => m.disableForceDoubleSide());
        this._renderingManager.redraw();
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
        const opacity = meta.opacity ?? 1;
        return {
            opacity: opacity,
            transparent: meta.transparent || opacity < 1, // make easier to use opacity parameter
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
            preciseEdges: true,
            physical: {
                metalness: meta.metalness,
                roughness: meta.roughness
            }
        };
        return Object.assign(mp, p);
    }
    createMeshMaterial(parameters) {
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        const mat = Web3DMeshMaterial.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, p);
        if (this.clipPlaneCutsEnabled || this.forceDoubleSideEnabled)
            mat.enableForceDoubleSide();
        return mat;
    }
    createLineMaterial(parameters, action) {
        const { metaMaterial } = parameters;
        const p = Object.assign({
            color: this.getLineColor(metaMaterial, action),
            linewidth: metaMaterial.lineWidth ?? 2,
            outputNormalEdgeBuffer: action.lodLevel === 1 /* LODLevel.Line */, // render edges around LOD lines
        }, this._toMaterialParameters(metaMaterial));
        const m = new Web3DLineMaterial(p, this._renderingManager.uniforms);
        if (metaMaterial.lineStyle !== LineStyle.Normal && metaMaterial.lineStyle !== undefined) {
            // All other line styles are treated as dashed (TODO: Add support for all other line styles)
            m.dashes = [1, 0.5];
        }
        return m;
    }
    getLineColor(metaMaterial, action) {
        const color = new Color(metaMaterial.color);
        if (action.lodLevel === 1 /* LODLevel.Line */) {
            if (metaMaterial.textureId !== undefined) {
                const avgc = this.textures.get(action.modelId).get(metaMaterial.textureId).averageColor;
                color.multiply(new Color().set(avgc.x, avgc.y, avgc.z));
            }
            // make color slightly darker for line lods to make transition from meshes with dark edge lines look smoother
            color.multiplyScalar(this._settingsDispatcher.settings.darkModeMaterials ?
                this._settingsDispatcher.settings.renderEdges ? 0.6 : 0.75 :
                this._settingsDispatcher.settings.renderEdges ? 0.75 : 0.85);
        }
        return color;
    }
    createPointMaterial(parameters) {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true,
        }, this._toMaterialParameters(metaMaterial));
        // override by generated texture
        if (transparent !== undefined)
            p.transparent = transparent;
        const pointMaterial = new Web3DMeshPointsMaterial(p, this._renderingManager.uniforms);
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
            .add(action.lodLevel) // Mesh lines require different material parameters to other lines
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
            params.map = this.textures.get(action.modelId).get(textureId).texture;
        params.isAttenuated = action.objectType === 3 /* ObjectType.ATTENUATED_POINT */;
        params.instancing = action.templateId !== undefined;
        if (action.objectType === 0 /* ObjectType.MESH */)
            return this.createMeshMaterial(params);
        else if (action.objectType === 1 /* ObjectType.LINE */)
            return this.createLineMaterial(params, action);
        else
            return this.createPointMaterial(params);
    }
    addModelTexture(modelId, textureId, texture, averageColor) {
        let modelTextures = this.textures.get(modelId);
        if (!modelTextures) {
            modelTextures = new Map();
            this.textures.set(modelId, modelTextures);
        }
        modelTextures.set(textureId, { texture, averageColor });
    }
    // returns true if texture is transparent
    async addTexture(modelId, textureId, image) {
        const texture = this.createEmptyTexture();
        this._loadingImagesCount++;
        const img = await toImage(new Blob([image]));
        texture.image = img;
        texture.needsUpdate = true;
        this._renderingManager.redraw();
        this._loadingImagesCount--;
        const averageColor = this.getAverageColor(img);
        this.addModelTexture(modelId, textureId, texture, averageColor);
        return averageColor.w < 1;
    }
    createEmptyTexture() {
        const texture = new Texture();
        texture.wrapS = RepeatWrapping;
        texture.wrapT = RepeatWrapping;
        texture.generateMipmaps = true;
        texture.anisotropy = 6;
        texture.magFilter = LinearFilter;
        texture.minFilter = LinearMipmapLinearFilter;
        texture.onUpdate = disposeImage;
        return texture;
    }
    getAverageColor(img) {
        this.canvasContext2D.clearRect(0, 0, 3, 3);
        this.canvasContext2D.drawImage(img, 0, 0, 3, 3);
        const data = this.canvasContext2D.getImageData(0, 0, 3, 3).data;
        const c = new Vector4();
        for (let i = 0; i < data.length; i += 4) {
            c.x += data[i];
            c.y += data[i + 1];
            c.z += data[i + 2];
            c.w += data[i + 3];
        }
        c.multiplyScalar(4 / data.length / 255);
        return c;
    }
    addTextTexture(modelId, texture) {
        const textureId = this.lastTextTextureId--;
        this.addModelTexture(modelId, textureId, texture, new Vector4(1, 1, 1, 1));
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
                t.texture.dispose();
            this.textures.delete(modelId);
        }
    }
}
//# sourceMappingURL=MaterialFactory.js.map