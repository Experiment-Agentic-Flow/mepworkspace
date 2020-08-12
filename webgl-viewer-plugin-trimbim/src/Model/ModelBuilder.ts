import {
    BufferAttribute,
    BufferGeometry,
    DoubleSide,
    LineBasicMaterial,
    LineDashedMaterial,
    LineSegments,
    Material,
    Mesh,
    MeshBasicMaterial,
    Points,
    Side
} from "three";
import { ClipPlane } from "../Tools/ClipPlane";
import { MaterialFactory } from "./MaterialFactory";
import { SelectionEffectPass } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/SelectionEffectPass";
import {
    ActionType,
    IAdd,
    IAddGrid,
    IMetaMaterial,
    IRemove,
    ISetBatchState,
    IUpdateFinished,
    ObjectType
} from "./ModelBuilderTypes";
import { Settings } from "@technology/webgl-viewer/dist/esnext/Viewer/Settings";
import { ViewerPointsMaterial } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerPointsMaterial";
import { ViewerMeshMaterial } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/ViewerMeshMaterial";
import { RenderingManager } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/RenderingManager";
import { ITrimbimMaterialsMessage } from "../GeometryEngine/ThreadWorkerMessages";
import { TrimbimModel } from "./TrimbimModel";
import { CameraSubject } from "@technology/webgl-viewer/dist/esnext/Viewer/CameraSubject";
import { HtmlElementPositioner } from "@technology/webgl-viewer/dist/esnext/Viewer/HtmlElementPositioner";
import { GridGeometry } from "./Grid/GridGeometry";
import { TrimbimSettings } from "../interfaces";
import { Picker } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/Picker";

export class ModelBuilder {
    public models: Map<string, TrimbimModel>;
    private readonly hoverMaterial: MeshBasicMaterial;
    private readonly _gridMaterial: Material;

    private _actionQueue: Array<IAdd | IRemove | ISetBatchState | IUpdateFinished>;
    private _materialFactory: MaterialFactory;

    private _materials = new Map<string, IMetaMaterial[]>();

    constructor(
        private _selectionEffect: SelectionEffectPass,
        private _settings: Settings,
        private _trimbimSettings: TrimbimSettings,
        private _renderingManager: RenderingManager,
        private _camera: CameraSubject,
        private htmlElementPositioner: HtmlElementPositioner,
        private picker: Picker
    ) {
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

    set clipPlanes(clipPlanes: ClipPlane[]) {
        this._materialFactory = new MaterialFactory(clipPlanes, this._settings, this._trimbimSettings, this._renderingManager);
        this.hoverMaterial.clippingPlanes = clipPlanes;
    }

    addToQueue(actions: Array<IAdd | IRemove | ISetBatchState | IUpdateFinished>): void {
        for (const action of actions) {
            if (!this.mergeWithQueue(action))
                this._actionQueue.push(action);
        }
        // state changes should be executed after adds
        this._actionQueue.sort((a1, a2) => a1.actionType - a2.actionType);
    }

    private mergeWithQueue(action: IAdd | IRemove | ISetBatchState | IUpdateFinished): boolean {
        // In case if queue already contains actions for the same batch, merge them together

        if (action.actionType === ActionType.REMOVAL)
            this._actionQueue = this._actionQueue.filter(a => !((a.actionType === ActionType.ADD || a.actionType === ActionType.REMOVAL) && a.modelId === action.modelId && a.batchId === action.batchId));

        if (action.actionType === ActionType.ADD)
            this._actionQueue = this._actionQueue.filter(a => !(a.actionType === ActionType.ADD && a.modelId === action.modelId && a.batchId === action.batchId));

        if (action.actionType === ActionType.SET_BATCH_STATE) {
            const overriddenAction = this._actionQueue.find(a => a.actionType !== ActionType.UPDATE_FINISHED && a.modelId === action.modelId && a.batchId === action.batchId);
            if (overriddenAction) {
                if (overriddenAction.actionType === ActionType.ADD || overriddenAction.actionType === ActionType.SET_BATCH_STATE)
                    overriddenAction.state = action.state;
                return true;
            }
        }
        return false;
    }

    isProcessingQueue(): boolean {
        return this._actionQueue.length > 0 || this._materialFactory.isLoadingImages();
    }

    removePendingUpdateFinishedAction(modelId: string): void {
        this._actionQueue = this._actionQueue.filter(a => a.modelId !== modelId || a.actionType !== ActionType.UPDATE_FINISHED);
    }

    set intersectingClipPlanes(state: boolean) {
        this._materialFactory.intersectingClipPlanes = state;
        this._renderingManager.redraw();
    }

    get intersectingClipPlanes(): boolean {
        return this._materialFactory.intersectingClipPlanes;
    }

    private _updateScene(): void {
        // increase perceived performance by yielding picks processing
        if (this.picker.pickerBusy) return;

        const start = performance.now();
        while (this._actionQueue.length > 0) {
            const action = this._actionQueue.shift();
            const model = this.models.get(action.modelId);
            if (!model) continue; // model was unloaded

            switch (action.actionType) {
                case ActionType.ADD: this.add(model, action); break;
                case ActionType.REMOVAL: this.remove(model, action); break;
                case ActionType.SET_BATCH_STATE: this.setState(model, action); break;
                case ActionType.UPDATE_FINISHED: model.onGeometryUpdateFinished(); break;
            }
            this._renderingManager.redraw();

            if (performance.now() - start > 4) return;
        }
    }

    addMaterials(message: ITrimbimMaterialsMessage): void {
        if (!this._materials.has(message.modelId))
            this._materials.set(message.modelId, message.materials);
        else this._materials.get(message.modelId).push(...message.materials);
    }

    public setMeshMaterialsSidedness(side: Side, ignoreTextured: boolean): void {
        this._materialFactory.setMeshMaterialsSidedness(side, ignoreTextured);
    }

    public restoreMeshMaterialsSidedness(): void {
        this._materialFactory.restoreMeshMaterialsSidedness();
    }

    public buildMesh(action: IAdd): Mesh {
        const buffer = new BufferGeometry();

        buffer.setIndex(new BufferAttribute(action.indices, 1));

        buffer.setAttribute("position", new BufferAttribute(action.positions, 3));
        buffer.setAttribute("normal", new BufferAttribute(action.normals, 3, true));

        // Remove buffers from RAM after they are transfered to VRAM
        function disposeArray(): void {
            // @ts-ignore
            this.array = [];
        }
        (buffer.attributes.normal as BufferAttribute).onUpload(disposeArray);
        (buffer.attributes.position as BufferAttribute).onUpload(disposeArray);
        buffer.index.onUpload(disposeArray);

        if (action.uvs.length !== 0) {
            buffer.setAttribute("uv", new BufferAttribute(action.uvs, 2));
            (buffer.attributes.uv as BufferAttribute).onUpload(disposeArray);
        }

        const { visible, selected, hovered } = action.state;

        for (const group of visible)
            buffer.addGroup(group.start, group.count, 0);
        if (hovered) {
            for (const group of hovered)
                buffer.addGroup(group.start, group.count, 1);
        }

        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const meshMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action) as ViewerMeshMaterial;

        const mesh = new Mesh(buffer, [meshMaterial, this.hoverMaterial]);

        mesh.userData = action.userData;

        mesh.position.set(
            action.position[0],
            action.position[1],
            action.position[2]
        );

        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        mesh.frustumCulled = false; // No need to do it twice

        if (selected.length > 0)
            this._selectionEffect.addObject(action.modelId, this.getBatchId(mesh), mesh, selected);
        return mesh;
    }

    public buildPoint(action: IAdd): Points {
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
        const pointMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action) as ViewerPointsMaterial;

        const object = new Points(buffer, [pointMaterial, this.hoverMaterial]);
        object.userData = action.userData;

        object.position.set(
            action.position[0],
            action.position[1],
            action.position[2]
        );

        object.matrixAutoUpdate = false;
        object.updateMatrix();
        object.frustumCulled = false; // No need to do it twice

        if (selected.length > 0)
            this._selectionEffect.addObject(action.modelId, this.getBatchId(object), object, selected);

        return object;
    }

    public buildLine(action: IAdd): LineSegments {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const lineMaterial = this._materialFactory.getMaterial(action.materialId, metaMaterial, action) as LineBasicMaterial;
        return this.createLine(new BufferGeometry(), [lineMaterial, this.hoverMaterial], action);
    }

    private createLine(geometry: BufferGeometry, materials: Material[], action: IAdd): LineSegments {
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

        object.position.set(
            action.position[0],
            action.position[1],
            action.position[2]
        );

        object.matrixAutoUpdate = false;
        object.updateMatrix();
        object.frustumCulled = false; // No need to do it twice

        const add = action as IAdd;
        if (add.state) {
            if (selected.length > 0)
                this._selectionEffect.addObject(action.modelId, this.getBatchId(object), object, selected);
        }

        return object;
    }

    public buildGrid(action: IAddGrid): LineSegments {
        const geometry = new GridGeometry();
        const grid = this.createLine(geometry, [this._gridMaterial, this.hoverMaterial], action);
        grid.computeLineDistances();
        grid.updateMatrixWorld();
        geometry.initLabels(action, grid.matrixWorld, this._camera, this.htmlElementPositioner);
        return grid;
    }

    private setState(model: TrimbimModel, action: ISetBatchState): void {
        const batchObject = model._batches.get(action.batchId) as Mesh | LineSegments | Points;
        if (!batchObject) return; // TODO: thread worker is sending state changes for objects culled by lodding

        const buffer = batchObject.geometry as BufferGeometry;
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

    private getBatchId(batchObject: Mesh | LineSegments | Points): string {
        return batchObject.userData && batchObject.userData.id !== undefined ? batchObject.userData.id.toString() : "";
    }

    private remove(model: TrimbimModel, action: IRemove): void {
        const batchObject = model._batches.get(action.batchId) as Mesh | LineSegments | Points;
        if (!batchObject) return; // TODO: why??

        this.removeBatch(model, action.batchId, batchObject);
    }

    removeBatch(model: TrimbimModel, batchId: string | number, batchObject: Mesh | LineSegments | Points): void {
        model.remove(batchObject);
        batchObject.geometry.dispose();
        model._batches.delete(batchId);
        this._selectionEffect.removeObject(model.name, batchId);
    }

    private add(model: TrimbimModel, action: IAdd): void {
        const batchObject = this.buildObject(action);
        model.add(batchObject);
        model._batches.set(batchObject.userData.id, batchObject);
    }

    private buildObject(action: IAdd): Mesh | LineSegments | Points {
        if (action.objectType === ObjectType.MESH)
            return this.buildMesh(action);
        else if (action.objectType === ObjectType.LINE)
            return this.buildLine(action);
        else if (action.objectType === ObjectType.GRID)
            return this.buildGrid(action as IAddGrid);
        else if (action.objectType === ObjectType.POINT)
            return this.buildPoint(action);
        else if (action.objectType === ObjectType.ATTENUATED_POINT)
            return this.buildPoint(action);
        else
            throw new Error("unsupported object type! " + action.objectType);
    }

    disposeMaterials(modelId: string): void {
        this._materialFactory.disposeModel(modelId);
    }
}
