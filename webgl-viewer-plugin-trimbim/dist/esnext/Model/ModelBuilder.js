import { Box3, BufferAttribute, BufferGeometry, InstancedBufferGeometry, Mesh, Points, Sphere, } from "three";
import { MaterialFactory } from "./MaterialFactory";
import { ThickLine } from "@technology/webgl-viewer/dist/esnext/CustomObjects/ThickLine";
import { WebGPUMaterialFactory } from "./WebGPUMaterialFactory";
export class ModelBuilder {
    constructor(_selectionEffect, _settingsDispatcher, _renderingManager, _camera, picker, textureGenerator) {
        this._selectionEffect = _selectionEffect;
        this._settingsDispatcher = _settingsDispatcher;
        this._renderingManager = _renderingManager;
        this._camera = _camera;
        this.picker = picker;
        this.textureGenerator = textureGenerator;
        this._materials = new Map();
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
        if (batchAction.actionType === 1 /* REMOVE_BATCH */)
            this._actionQueue = batchQueue.filter(a => !((a.actionType === 0 /* ADD_BATCH */ || a.actionType === 1 /* REMOVE_BATCH */) && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));
        if (batchAction.actionType === 0 /* ADD_BATCH */)
            this._actionQueue = batchQueue.filter(a => !(a.actionType === 0 /* ADD_BATCH */ && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));
        if (batchAction.actionType === 2 /* SET_BATCH_STATE */) {
            const overriddenAction = batchQueue.find(a => a.modelId === batchAction.modelId && a.batchId === batchAction.batchId);
            if (overriddenAction) {
                if (overriddenAction.actionType === 0 /* ADD_BATCH */ || overriddenAction.actionType === 2 /* SET_BATCH_STATE */)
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
        this._actionQueue = this._actionQueue.filter(a => a.modelId !== modelId || a.actionType !== 3 /* UPDATE_FINISHED */);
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
                case 0 /* ADD_BATCH */:
                    this.addBatch(model, action);
                    break;
                case 1 /* REMOVE_BATCH */:
                    this.removeBatch(model, action);
                    break;
                case 2 /* SET_BATCH_STATE */:
                    this.setBatchState(model, action);
                    break;
                case 3 /* UPDATE_FINISHED */:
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
        const transparent = await this._materialFactory.addTexture(message.modelId, message.textureId, message.image, message.imageFormat);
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
        const textTextures = this.textureGenerator.generateTextTextures(textDescs);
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
        geometry.setAttribute("normal", new BufferAttribute(action.normals, 3, true));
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
        geometry.setAttribute("position", new BufferAttribute(action.positions, 3));
        geometry.attributes.position.onUpload(this.disposeArray(geometry));
        if (action.pointUvs && action.pointUvs.length !== 0) {
            geometry.setAttribute("pointUv", new BufferAttribute(action.pointUvs, 4));
            geometry.attributes.pointUv.onUpload(this.disposeArray(geometry));
        }
        if (action.pointSizes && action.pointSizes.length !== 0) {
            geometry.setAttribute("pointSize", new BufferAttribute(action.pointSizes, 4));
            geometry.attributes.pointSize.onUpload(this.disposeArray(geometry));
        }
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const pointMaterial = this._materialFactory.getMaterial(action, metaMaterial);
        return new Points(geometry, this._materialFactory.toMaterialArray(pointMaterial));
    }
    buildLine(geometry, action) {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const lineMaterial = this._materialFactory.getMaterial(action, metaMaterial);
        const object = new ThickLine(new InstancedBufferGeometry(), this._materialFactory.toMaterialArray(lineMaterial));
        const attr = new BufferAttribute(action.positions, 3);
        attr.onUpload(this.disposeArray(geometry));
        object.geometry.setAttribute("position", attr);
        if (lineMaterial.dashSize !== undefined)
            object.computeLineDistances();
        return object;
    }
    setBatchState(model, action) {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject)
            return; // TODO: thread worker is sending state changes for objects culled by lodding
        this.applyState(batchObject, action);
    }
    applyState(object, action) {
        const state = action.state;
        const buffer = object.geometry;
        buffer.clearGroups();
        if (state.visible) {
            for (const group of state.visible)
                buffer.addGroup(group.start, group.count, 0);
        }
        if (state.hovered) {
            for (const group of state.hovered)
                buffer.addGroup(group.start, group.count, 1);
        }
        if (state.customMaterialIds) {
            const newMaterials = object.material.slice(0, 2);
            for (const [materialId, groups] of state.customMaterialIds) {
                const originalMetaMaterial = this._materials.get(action.modelId)[action.materialId];
                const metaMaterial = this._materials.get(action.modelId)[materialId];
                newMaterials.push(this._materialFactory.getMaterial(action, this.mergeMaterials(originalMetaMaterial, metaMaterial)));
                for (const group of groups)
                    buffer.addGroup(group.start, group.count, newMaterials.length - 1);
            }
            object.material = newMaterials;
        }
        if (state.selected && state.selected.length > 0)
            this._selectionEffect.addObject(action.modelId, this.getBatchId(object), object, state.selected);
        else
            this._selectionEffect.removeObject(action.modelId, this.getBatchId(object));
    }
    mergeMaterials(orig, custom) {
        const mat = Object.assign({}, orig);
        return Object.assign(mat, custom);
    }
    getBatchId(batchObject) {
        return batchObject.userData && batchObject.userData.id !== undefined ? batchObject.userData.id.toString() : "";
    }
    removeBatch(model, action) {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject)
            return; // TODO: why??
        this.removeBatchObject(model, action.batchId, batchObject);
    }
    removeBatchObject(model, batchId, batchObject) {
        model.remove(batchObject);
        batchObject.geometry.dispose();
        model._batches.delete(batchId);
        this._selectionEffect.removeObject(model.name, batchId);
        if (this.batchChangeCallback)
            this.batchChangeCallback({ action: "remove", modelId: model.name, objectId: batchObject.id });
    }
    addBatch(model, action) {
        const batchObject = this.buildObject(new BufferGeometry(), action);
        this.assignBatchParameters(batchObject, action);
        model.add(batchObject);
        model._batches.set(batchObject.userData.id, batchObject);
        if (this.batchChangeCallback)
            this.batchChangeCallback({ action: "add", modelId: model.name, objectId: batchObject.id });
    }
    buildObject(geometry, action) {
        if (action.objectType === 0 /* MESH */)
            return this.buildMesh(geometry, action);
        else if (action.objectType === 1 /* LINE */)
            return this.buildLine(geometry, action);
        else if (action.objectType === 2 /* POINT */)
            return this.buildPoint(geometry, action);
        else if (action.objectType === 3 /* ATTENUATED_POINT */)
            return this.buildPoint(geometry, action);
        else
            throw new Error("unsupported object type! " + action.objectType);
    }
    disposeMaterials(modelId) {
        this._materials.delete(modelId);
        this._materialFactory.disposeModel(modelId);
    }
    subscribeBatchChanges(callback) {
        this.batchChangeCallback = callback;
    }
    unsubscribeBatchChanges() {
        this.batchChangeCallback = undefined;
    }
}
//# sourceMappingURL=ModelBuilder.js.map