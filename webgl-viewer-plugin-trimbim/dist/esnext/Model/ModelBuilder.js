import { BufferAttribute, BufferGeometry, DoubleSide, LineDashedMaterial, LineSegments, Mesh, MeshBasicMaterial, Points } from "three";
import { MaterialFactory } from "./MaterialFactory";
import { GridGeometry } from "./Grid/GridGeometry";
export class ModelBuilder {
    constructor(_selectionEffect, _settings, _trimbimSettings, _renderingManager, _camera, htmlElementPositioner, picker) {
        this._selectionEffect = _selectionEffect;
        this._settings = _settings;
        this._trimbimSettings = _trimbimSettings;
        this._renderingManager = _renderingManager;
        this._camera = _camera;
        this.htmlElementPositioner = htmlElementPositioner;
        this.picker = picker;
        this._materials = new Map();
        this.models = new Map();
        this._actionQueue = [];
        // TODO: Move these to MaterialFactory?
        this.hoverMaterial = new MeshBasicMaterial({
            color: _settings.hoverColor,
            transparent: true,
            opacity: 0.1,
            depthWrite: false,
            side: DoubleSide
        });
        this._gridMaterial = new LineDashedMaterial({
            color: 0x00000,
            linewidth: 1,
            scale: 1,
            dashSize: 1,
            gapSize: 0.5,
        });
        _renderingManager.addAnimationFrameListener(() => this._updateScene());
    }
    set clipPlanes(clipPlanes) {
        this._materialFactory = new MaterialFactory(clipPlanes, this._settings, this._trimbimSettings, this._renderingManager);
        this.hoverMaterial.clippingPlanes = clipPlanes;
    }
    addToQueue(actions) {
        for (const action of actions) {
            if (!this.mergeWithQueue(action))
                this._actionQueue.push(action);
        }
        // state changes should be executed after adds
        this._actionQueue.sort((a1, a2) => a1.actionType - a2.actionType);
    }
    mergeWithQueue(action) {
        // In case if queue already contains actions for the same batch, merge them together
        if (action.actionType === 0 /* REMOVAL */)
            this._actionQueue = this._actionQueue.filter(a => !((a.actionType === 1 /* ADD */ || a.actionType === 0 /* REMOVAL */) && a.modelId === action.modelId && a.batchId === action.batchId));
        if (action.actionType === 1 /* ADD */)
            this._actionQueue = this._actionQueue.filter(a => !(a.actionType === 1 /* ADD */ && a.modelId === action.modelId && a.batchId === action.batchId));
        if (action.actionType === 2 /* SET_BATCH_STATE */) {
            const overriddenAction = this._actionQueue.find(a => a.actionType !== 3 /* UPDATE_FINISHED */ && a.modelId === action.modelId && a.batchId === action.batchId);
            if (overriddenAction) {
                if (overriddenAction.actionType === 1 /* ADD */ || overriddenAction.actionType === 2 /* SET_BATCH_STATE */)
                    overriddenAction.state = action.state;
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
                case 1 /* ADD */:
                    this.add(model, action);
                    break;
                case 0 /* REMOVAL */:
                    this.remove(model, action);
                    break;
                case 2 /* SET_BATCH_STATE */:
                    this.setState(model, action);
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
    addMaterials(message) {
        if (!this._materials.has(message.modelId))
            this._materials.set(message.modelId, message.materials);
        else
            this._materials.get(message.modelId).push(...message.materials);
    }
    setMeshMaterialsSidedness(side, ignoreTextured) {
        this._materialFactory.setMeshMaterialsSidedness(side, ignoreTextured);
    }
    restoreMeshMaterialsSidedness() {
        this._materialFactory.restoreMeshMaterialsSidedness();
    }
    buildMesh(action) {
        const buffer = new BufferGeometry();
        buffer.setIndex(new BufferAttribute(action.indices, 1));
        buffer.setAttribute("position", new BufferAttribute(action.positions, 3));
        buffer.setAttribute("normal", new BufferAttribute(action.normals, 3, true));
        // Remove buffers from RAM after they are transfered to VRAM
        function disposeArray() {
            // @ts-ignore
            this.array = [];
        }
        buffer.attributes.normal.onUpload(disposeArray);
        buffer.attributes.position.onUpload(disposeArray);
        buffer.index.onUpload(disposeArray);
        if (action.uvs.length !== 0) {
            buffer.setAttribute("uv", new BufferAttribute(action.uvs, 2));
            buffer.attributes.uv.onUpload(disposeArray);
        }
        const { visible, selected, hovered } = action.state;
        for (const group of visible)
            buffer.addGroup(group.start, group.count, 0);
        if (hovered) {
            for (const group of hovered)
                buffer.addGroup(group.start, group.count, 1);
        }
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const meshMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action);
        const mesh = new Mesh(buffer, [meshMaterial, this.hoverMaterial]);
        mesh.userData = action.userData;
        mesh.position.set(action.position[0], action.position[1], action.position[2]);
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        mesh.frustumCulled = false; // No need to do it twice
        if (selected.length > 0)
            this._selectionEffect.addObject(action.modelId, this.getBatchId(mesh), mesh, selected);
        return mesh;
    }
    buildPoint(action) {
        const buffer = new BufferGeometry();
        buffer.setAttribute("position", new BufferAttribute(action.positions, 3));
        if (action.uvs.length !== 0)
            buffer.setAttribute("pointUv", new BufferAttribute(action.uvs, 4));
        if (action.pointSizes.length !== 0)
            buffer.setAttribute("pointSize", new BufferAttribute(action.pointSizes, 4));
        buffer.computeBoundingBox();
        const { visible, selected } = action.state;
        for (const group of visible)
            buffer.addGroup(group.start, group.count, 0);
        for (const group of selected)
            buffer.addGroup(group.start, group.count, 1);
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const pointMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action);
        const object = new Points(buffer, [pointMaterial, this.hoverMaterial]);
        object.userData = action.userData;
        object.position.set(action.position[0], action.position[1], action.position[2]);
        object.matrixAutoUpdate = false;
        object.updateMatrix();
        object.frustumCulled = false; // No need to do it twice
        if (selected.length > 0)
            this._selectionEffect.addObject(action.modelId, this.getBatchId(object), object, selected);
        return object;
    }
    buildLine(action) {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const lineMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action);
        return this.createLine(new BufferGeometry(), [lineMaterial, this.hoverMaterial], action);
    }
    createLine(geometry, materials, action) {
        geometry.setAttribute("position", new BufferAttribute(action.positions, 3));
        geometry.computeBoundingBox();
        const { visible, selected, hovered } = action.state;
        for (const group of visible)
            geometry.addGroup(group.start, group.count, 0);
        if (hovered) {
            for (const group of hovered)
                geometry.addGroup(group.start, group.count, 0);
        }
        const object = new LineSegments(geometry, materials);
        object.userData = action.userData;
        object.position.set(action.position[0], action.position[1], action.position[2]);
        object.matrixAutoUpdate = false;
        object.updateMatrix();
        object.frustumCulled = false; // No need to do it twice
        const add = action;
        if (add.state) {
            if (selected.length > 0)
                this._selectionEffect.addObject(action.modelId, this.getBatchId(object), object, selected);
        }
        return object;
    }
    buildGrid(action) {
        const geometry = new GridGeometry();
        const grid = this.createLine(geometry, [this._gridMaterial, this.hoverMaterial], action);
        grid.computeLineDistances();
        grid.updateMatrixWorld();
        geometry.initLabels(action, grid.matrixWorld, this._camera, this.htmlElementPositioner);
        return grid;
    }
    setState(model, action) {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject)
            return; // TODO: thread worker is sending state changes for objects culled by lodding
        const buffer = batchObject.geometry;
        const { visible, selected, hovered } = action.state;
        buffer.clearGroups();
        for (const group of visible)
            buffer.addGroup(group.start, group.count, 0);
        if (hovered) {
            for (const group of hovered)
                buffer.addGroup(group.start, group.count, 1);
        }
        if (selected.length > 0)
            this._selectionEffect.addObject(model.name, this.getBatchId(batchObject), batchObject, selected);
        else
            this._selectionEffect.removeObject(model.name, this.getBatchId(batchObject));
    }
    getBatchId(batchObject) {
        return batchObject.userData && batchObject.userData.id !== undefined ? batchObject.userData.id.toString() : "";
    }
    remove(model, action) {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject)
            return; // TODO: why??
        this.removeBatch(model, action.batchId, batchObject);
    }
    removeBatch(model, batchId, batchObject) {
        model.remove(batchObject);
        batchObject.geometry.dispose();
        model._batches.delete(batchId);
        this._selectionEffect.removeObject(model.name, batchId);
    }
    add(model, action) {
        const batchObject = this.buildObject(action);
        model.add(batchObject);
        model._batches.set(batchObject.userData.id, batchObject);
    }
    buildObject(action) {
        if (action.objectType === 0 /* MESH */)
            return this.buildMesh(action);
        else if (action.objectType === 1 /* LINE */)
            return this.buildLine(action);
        else if (action.objectType === 2 /* GRID */)
            return this.buildGrid(action);
        else if (action.objectType === 3 /* POINT */)
            return this.buildPoint(action);
        else if (action.objectType === 4 /* ATTENUATED_POINT */)
            return this.buildPoint(action);
        else
            throw new Error("unsupported object type! " + action.objectType);
    }
    disposeMaterials(modelId) {
        this._materialFactory.disposeModel(modelId);
    }
}
//# sourceMappingURL=ModelBuilder.js.map