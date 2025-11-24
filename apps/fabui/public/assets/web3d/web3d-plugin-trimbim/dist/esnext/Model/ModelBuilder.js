import { Box3, BufferAttribute, BufferGeometry, Mesh, Sphere, } from "three";
import { MaterialFactory } from "./MaterialFactory.js";
import { WebGPUMaterialFactory } from "./WebGPUMaterialFactory.js";
import { MeshLine } from "@technology/web3d/dist/esnext/CustomObjects/MeshLine.js";
import { MeshLineGeometry } from "@technology/web3d/dist/esnext/CustomObjects/MeshLineGeometry.js";
import { iterateTypedRanges } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { invertRanges } from "@technology/web3d/dist/esnext/Helpers/DisplayRanges.js";
import { MeshPointsGeometry } from "@technology/web3d/dist/esnext/CustomObjects/MeshPointsGeometry.js";
import { Line2 } from "three/examples/jsm/lines/webgpu/Line2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
export class ModelBuilder {
    _selectionEffect;
    _settingsDispatcher;
    _renderingManager;
    _camera;
    picker;
    textureGenerator;
    isWebGPU;
    models;
    _actionQueue;
    _materialFactory;
    _materials = new Map();
    disposeArray;
    constructor(_selectionEffect, _settingsDispatcher, _renderingManager, _camera, picker, textureGenerator, isWebGPU = false) {
        this._selectionEffect = _selectionEffect;
        this._settingsDispatcher = _settingsDispatcher;
        this._renderingManager = _renderingManager;
        this._camera = _camera;
        this.picker = picker;
        this.textureGenerator = textureGenerator;
        this.isWebGPU = isWebGPU;
        this.models = new Map();
        this._actionQueue = [];
        _renderingManager.addAnimationFrameListener(() => this._updateScene());
        this._materialFactory = this._renderingManager.isWebgpu() ?
            new WebGPUMaterialFactory(this._settingsDispatcher, this._renderingManager, this._camera) :
            new MaterialFactory(this._settingsDispatcher, this._renderingManager, this._camera);
        this.setupDisposeArrays(_renderingManager, _settingsDispatcher);
    }
    setupDisposeArrays(renderingManager, settingsDispatcher) {
        // Delete buffers from RAM after they are transfered to VRAM
        this.disposeArray = this._renderingManager.isWebgpu() ? () => () => { } :
            (geometry) => function () {
                // @ts-ignore
                const attribute = this;
                // force generate wireframe index, before deleting original one
                if (geometry.index === attribute && settingsDispatcher.settings.debugRenderWireframe) {
                    const wireframeIndex = renderingManager.renderer.geometries.getWireframeAttribute(geometry);
                    wireframeIndex.onUpload(function () {
                        // @ts-ignore again, delete after gpu upload
                        delete this.array;
                    });
                    // @ts-ignore
                    geometry.wireframeIndex = wireframeIndex;
                }
                delete attribute.array;
            };
    }
    addToQueue(actions) {
        for (const action of actions) {
            if (!this.mergeWithQueue(action))
                this._actionQueue.push(action);
        }
    }
    mergeWithQueue(action) {
        // In case if queue already contains actions for the same batch, merge them together
        const batchAction = action;
        const batchQueue = this._actionQueue;
        // not a batch action, merging not required
        if (batchAction.batchId === undefined)
            return false;
        if (batchAction.actionType === 1 /* ActionType.REMOVE_BATCH */)
            this._actionQueue = batchQueue.filter(a => !((a.actionType === 0 /* ActionType.ADD_BATCH */ || a.actionType === 1 /* ActionType.REMOVE_BATCH */) && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));
        if (batchAction.actionType === 0 /* ActionType.ADD_BATCH */)
            this._actionQueue = batchQueue.filter(a => !(a.actionType === 0 /* ActionType.ADD_BATCH */ && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));
        if (batchAction.actionType === 2 /* ActionType.SET_BATCH_STATE */) {
            const overriddenAction = batchQueue.find(a => a.modelId === batchAction.modelId && a.batchId === batchAction.batchId);
            if (overriddenAction) {
                if (overriddenAction.actionType === 0 /* ActionType.ADD_BATCH */ || overriddenAction.actionType === 2 /* ActionType.SET_BATCH_STATE */)
                    overriddenAction.state = batchAction.state;
                return true;
            }
        }
        return false;
    }
    isProcessingQueue() {
        return this._actionQueue.length > 0 || this._materialFactory.isLoadingImages();
    }
    removePendingUpdateFinishedAction(modelId) {
        this._actionQueue = this._actionQueue.filter(a => a.modelId !== modelId || a.actionType !== 3 /* ActionType.UPDATE_FINISHED */);
    }
    set intersectingClipPlanes(state) {
        this._materialFactory.intersectingClipPlanes = state;
        this._renderingManager.redraw();
    }
    get intersectingClipPlanes() {
        return this._materialFactory.intersectingClipPlanes;
    }
    _updateScene() {
        // increase perceived performance by yielding picks processing
        if (this.picker.pickerBusy)
            return;
        const start = performance.now();
        while (this._actionQueue.length > 0) {
            const action = this._actionQueue.shift();
            const model = this.models.get(action.modelId);
            if (!model)
                continue; // model was unloaded
            switch (action.actionType) {
                case 0 /* ActionType.ADD_BATCH */:
                    this.addBatch(model, action);
                    break;
                case 1 /* ActionType.REMOVE_BATCH */:
                    this.removeBatch(model, action);
                    break;
                case 2 /* ActionType.SET_BATCH_STATE */:
                    this.setBatchState(model, action);
                    break;
                case 3 /* ActionType.UPDATE_FINISHED */:
                    model.onGeometryUpdateFinished();
                    break;
            }
            this._renderingManager.redraw();
            if (performance.now() - start > 4)
                return;
        }
    }
    addMaterials(modelId, materials) {
        if (!this._materials.has(modelId))
            this._materials.set(modelId, materials);
        else
            this._materials.get(modelId).push(...materials);
    }
    async addTexture(message) {
        const transparent = await this._materialFactory.addTexture(message.modelId, message.textureId, message.image);
        message.image = undefined; // avoid sending back
        message.transparent = transparent;
    }
    addTextTextures(message) {
        // Generating textures:
        const textDescs = new Array(message.texts.length);
        for (let i = 0; i < message.texts.length; ++i) {
            textDescs[i] = {
                text: message.texts[i],
                font: message.styles[i].font,
                size: message.styles[i].size,
            };
        }
        const textTextures = this.textureGenerator.generateTextAtlases(textDescs);
        // Adding textures to model:
        const atlasTextureIds = [];
        for (const atlas of textTextures.atlases) {
            const textureId = this._materialFactory.addTextTexture(message.modelId, atlas.texture);
            atlasTextureIds.push(textureId);
        }
        // Creating response:
        message.textureDesc = new Array(textTextures.samples.length);
        for (let i = 0; i < textTextures.samples.length; ++i) {
            const desc = {};
            const sample = textTextures.samples[i];
            const atlas = textTextures.atlases[sample.atlasIndex];
            desc.textureId = atlasTextureIds[sample.atlasIndex];
            desc.width = sample.width / devicePixelRatio;
            desc.height = sample.height / devicePixelRatio;
            desc.pointUvs = [
                sample.offsetX / atlas.size,
                sample.offsetY / atlas.size,
                (sample.offsetX + sample.width) / atlas.size,
                (sample.offsetY + sample.height) / atlas.size,
            ];
            message.textureDesc[i] = desc;
        }
        // avoid sending back
        message.texts = undefined;
        message.styles = undefined;
    }
    enableClipPlaneCuts() {
        this._materialFactory.enableClipPlaneCuts();
    }
    disableClipPlaneCuts() {
        this._materialFactory.disableClipPlaneCuts();
    }
    setModelClipping(modelId, isClippable) {
        this._materialFactory.setMaterialClipping(modelId, isClippable);
    }
    assignBatchParameters(object, action) {
        const geometry = object.geometry;
        object.userData = action.userData;
        object.matrixAutoUpdate = false;
        object.applyMatrix4(action.transform);
        object.matrix.copy(action.transform);
        geometry.boundingBox = new Box3().copy(action.boundingBox);
        geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());
        this.applyState(object, action);
    }
    buildMesh(geometry, action) {
        geometry.setIndex(new BufferAttribute(action.indices, 1));
        geometry.index.onUpload(this.disposeArray(geometry));
        geometry.setAttribute("position", new BufferAttribute(action.positions, 3));
        geometry.attributes.position.onUpload(this.disposeArray(geometry));
        if (this.isWebGPU) {
            // TODO: Do this properly instead
            const normalsWithPadding = new Int16Array(action.normals.length / 3 * 4);
            for (let i = 0; i < action.normals.length / 3; ++i) {
                normalsWithPadding[4 * i] = action.normals[3 * i];
                normalsWithPadding[4 * i + 1] = action.normals[3 * i + 1];
                normalsWithPadding[4 * i + 2] = action.normals[3 * i + 2];
            }
            geometry.setAttribute("normal", new BufferAttribute(normalsWithPadding, 4, true));
        }
        else {
            geometry.setAttribute("normal", new BufferAttribute(action.normals, 3, true));
        }
        geometry.attributes.normal.onUpload(this.disposeArray(geometry));
        if (action.ids) {
            geometry.setAttribute("id", new BufferAttribute(action.ids, 1, false));
            geometry.attributes.id.onUpload(this.disposeArray(geometry));
        }
        if (action.uvs && action.uvs.length !== 0) {
            geometry.setAttribute("uv", new BufferAttribute(action.uvs, 2));
            geometry.attributes.uv.onUpload(this.disposeArray(geometry));
        }
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const meshMaterial = this._materialFactory.getMaterial(action, metaMaterial);
        return new Mesh(geometry, this._materialFactory.toMaterialArray(meshMaterial));
    }
    buildPoint(geometry, action) {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const pointMaterial = this._materialFactory.getMaterial(action, metaMaterial);
        const pointGeometry = new MeshPointsGeometry();
        pointGeometry.setPositions(action.positions, this.disposeArray(geometry));
        if (action.pointUvs)
            pointGeometry.setPointUv(action.pointUvs, this.disposeArray(geometry));
        if (action.pointSizes)
            pointGeometry.setPointSizes(action.pointSizes, this.disposeArray(geometry));
        return new Mesh(pointGeometry, this._materialFactory.toMaterialArray(pointMaterial));
    }
    buildLine(geometry, action) {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const lineMaterial = this._materialFactory.getMaterial(action, metaMaterial);
        if (this.isWebGPU) {
            const lineGeometry = new LineSegmentsGeometry();
            lineGeometry.setPositions(action.positions);
            return new Line2(lineGeometry, lineMaterial);
        }
        const lineGeometry = new MeshLineGeometry();
        lineGeometry.setPositions(action.positions, this.disposeArray(geometry));
        const object = new MeshLine(lineGeometry, this._materialFactory.toMaterialArray(lineMaterial));
        if (lineMaterial.dashed && lineMaterial.dashWorldUnits)
            object.computeLineDistances();
        return object;
    }
    setBatchState(model, action) {
        const batchObject = model._getBatch(action.batchId);
        if (!batchObject)
            return; // TODO: thread worker is sending state changes for objects culled by lodding
        this.applyState(batchObject, action);
    }
    applyLODMeshLineVisibility(object, state) {
        object.geometry.setVisibilityMask(state.visible);
        if (state.customMaterialRanges) {
            object.geometry.addVisibilityMask(state.customMaterialRanges);
            // Render entire geometry except custom material ranges, which are added later:
            invertRanges(state.customMaterialRanges, (start, count) => {
                object.geometry.addGroup(start, count, 0);
            });
        }
        else {
            object.geometry.addGroup(0, Infinity, 0);
        }
    }
    applyState(object, action) {
        const state = action.state;
        const geometry = object.geometry;
        geometry.clearGroups();
        // Mesh LOD MeshLines uses visibility mask to handle visibility (instead of groups) to reduce amount of draw calls
        // Non LOD lines still use groups
        if (action.lodLevel === 1 /* LODLevel.Line */ && object instanceof MeshLine) {
            this.applyLODMeshLineVisibility(object, state);
        }
        else {
            iterateTypedRanges(state.visible, (start, count) => {
                geometry.addGroup(start, count, 0);
            });
            iterateTypedRanges(state.hovered, (start, count) => {
                geometry.addGroup(start, count, 1);
            });
        }
        if (state.customMaterialRanges) {
            const newMaterials = object.material.slice(0, 2);
            const localMap = new Map();
            for (let i = 0; i < state.customMaterialRanges.starts.length; ++i) {
                const materialId = state.customMaterialIds[i];
                if (!localMap.has(materialId)) {
                    const originalMetaMaterial = this._materials.get(action.modelId)[action.materialId];
                    const metaMaterial = this._materials.get(action.modelId)[materialId];
                    newMaterials.push(this._materialFactory.getMaterial(action, this.mergeMaterials(originalMetaMaterial, metaMaterial)));
                    localMap.set(materialId, newMaterials.length - 1);
                }
                const start = state.customMaterialRanges.starts[i];
                const count = state.customMaterialRanges.counts[i] === 0xffffffff ? Infinity : state.customMaterialRanges.counts[i];
                geometry.addGroup(start, count, localMap.get(state.customMaterialIds[i]));
            }
            object.material = newMaterials;
        }
        if (state.selected && state.selected.starts.length > 0)
            this._selectionEffect.addObjectGroups(action.modelId, this.getBatchId(object), object, state.selected);
        else
            this._selectionEffect.removeObject(action.modelId, this.getBatchId(object));
    }
    mergeMaterials(orig, custom) {
        const mat = Object.assign({}, orig);
        return Object.assign(mat, custom);
    }
    getBatchId(batchObject) {
        return batchObject.userData?.id;
    }
    removeBatch(model, action) {
        model._removeBatch(action.batchId);
    }
    addBatch(model, action) {
        const batchObject = this.buildObject(new BufferGeometry(), action);
        this.assignBatchParameters(batchObject, action);
        model._addBatch(batchObject);
    }
    buildObject(geometry, action) {
        if (action.objectType === 0 /* ObjectType.MESH */)
            return this.buildMesh(geometry, action);
        else if (action.objectType === 1 /* ObjectType.LINE */)
            return this.buildLine(geometry, action);
        else if (action.objectType === 2 /* ObjectType.POINT */)
            return this.buildPoint(geometry, action);
        else if (action.objectType === 3 /* ObjectType.ATTENUATED_POINT */)
            return this.buildPoint(geometry, action);
        else
            throw new Error("unsupported object type! " + action.objectType);
    }
    disposeMaterials(modelId) {
        this._materials.delete(modelId);
        this._materialFactory.disposeModel(modelId);
    }
}
//# sourceMappingURL=ModelBuilder.js.map