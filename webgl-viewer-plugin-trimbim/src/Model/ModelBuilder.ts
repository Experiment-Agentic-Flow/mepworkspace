import {
    Box3,
    BufferAttribute,
    BufferGeometry, Color,
    DoubleSide, InstancedBufferGeometry,
    Line,
    Material,
    Mesh,
    MeshBasicMaterial,
    Points,
    Sphere,
} from "three";
import {MaterialFactory} from "./MaterialFactory";
import {SelectionEffectPass} from "@technology/webgl-viewer/dist/esnext/Rendering/SelectionEffectPass";
import {
    ActionType, AddGeometryAction,
    AddGeometryBatchAction,
    GeometryBatchAction,
    GeometryUpdateAction,
    ObjectType,
    RemoveGeometryBatchAction,
    SetBatchStateAction,
} from "./ModelBuilderTypes";
import {WVPointsMaterial} from "@technology/webgl-viewer/dist/esnext/Rendering/WVPointsMaterial";
import {WVMeshMaterial} from "@technology/webgl-viewer/dist/esnext/Rendering/WVMeshMaterial";
import {RenderingManager} from "@technology/webgl-viewer/dist/esnext/Rendering/RenderingManager";
import {
    ITextTextureMessage,
    ITextureMessage,
    ITrimbimMaterialsMessage,
    TextTextureDescription
} from "../GeometryEngine/WorkerMessages";
import {TrimbimModel} from "./TrimbimModel";
import {WVCamera} from "@technology/webgl-viewer/dist/esnext/Rendering/WVCamera";
import {IMetaMaterial, TrimbimSettings} from "../common";
import {Picker} from "@technology/webgl-viewer/dist/esnext/Picker/Picker";
import {GeometryObject3D} from "@technology/webgl-viewer/dist/esnext/Model";
import {WVLineMaterial} from "@technology/webgl-viewer/dist/esnext/Rendering/WVLineMaterial";
import {TextureGenerator} from "@technology/webgl-viewer/dist/esnext/Helpers/TextureGenerator";
import {ThickLine} from "@technology/webgl-viewer/dist/esnext/CustomObjects/ThickLine";
import {SettingsDispatcher} from "@technology/webgl-viewer/dist/esnext/SettingsDispatcher";
import {Settings} from "@technology/webgl-viewer/dist/esnext/common";
import {WebGPUMaterialFactory} from "./WebGPUMaterialFactory";

export class ModelBuilder {
    public models: Map<string, TrimbimModel>;

    private _actionQueue: GeometryUpdateAction[];
    private _materialFactory: MaterialFactory;

    private _materials = new Map<string, IMetaMaterial[]>();
    private batchChangeCallback: (data: any) => void;
    private disposeArray: (geometry: BufferGeometry) => () => void;

    constructor(
        private _selectionEffect: SelectionEffectPass,
        private _settingsDispatcher: SettingsDispatcher<Settings>,
        private _renderingManager: RenderingManager,
        private _camera: WVCamera,
        private picker: Picker,
        private textureGenerator: TextureGenerator,
    ) {
        this.models = new Map();
        this._actionQueue = [];
        _renderingManager.addAnimationFrameListener(() => this._updateScene());
        this._materialFactory = this._renderingManager.isWebgpu() ?
            new WebGPUMaterialFactory(this._settingsDispatcher, this._renderingManager, this._camera) :
            new MaterialFactory(this._settingsDispatcher, this._renderingManager, this._camera);
        this.setupDisposeArrays(_renderingManager, _settingsDispatcher);
    }

    private setupDisposeArrays(renderingManager: RenderingManager, settingsDispatcher: SettingsDispatcher<Settings>): void {
        // Delete buffers from RAM after they are transfered to VRAM
        this.disposeArray = this._renderingManager.isWebgpu() ? () => () => {} :
            (geometry: BufferGeometry) => function (): void {
                // @ts-ignore
                const attribute = this as BufferAttribute;

                // force generate wireframe index, before deleting original one
                if (geometry.index === attribute && settingsDispatcher.settings.debugRenderWireframe) {
                     const wireframeIndex = renderingManager.renderer.geometries.getWireframeAttribute(geometry);
                     wireframeIndex.onUpload(function (): void {
                         // @ts-ignore again, delete after gpu upload
                         delete this.array;
                     });
                     // @ts-ignore
                     geometry.wireframeIndex = wireframeIndex;
                }

                delete attribute.array;
            };
    }

    addToQueue(actions: GeometryUpdateAction[]): void {
        for (const action of actions) {
            if (!this.mergeWithQueue(action))
                this._actionQueue.push(action);
        }
    }

    private mergeWithQueue(action: GeometryUpdateAction): boolean {
        // In case if queue already contains actions for the same batch, merge them together
        const batchAction = action as GeometryBatchAction;
        const batchQueue = this._actionQueue as GeometryBatchAction[];

        // not a batch action, merging not required
        if (batchAction.batchId === undefined) return false;

        if (batchAction.actionType === ActionType.REMOVE_BATCH)
            this._actionQueue = batchQueue.filter(a => !((a.actionType === ActionType.ADD_BATCH || a.actionType === ActionType.REMOVE_BATCH) && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));

        if (batchAction.actionType === ActionType.ADD_BATCH)
            this._actionQueue = batchQueue.filter(a => !(a.actionType === ActionType.ADD_BATCH && a.modelId === batchAction.modelId && a.batchId === batchAction.batchId));

        if (batchAction.actionType === ActionType.SET_BATCH_STATE) {
            const overriddenAction = batchQueue.find(a => a.modelId === batchAction.modelId && a.batchId === batchAction.batchId);
            if (overriddenAction) {
                if (overriddenAction.actionType === ActionType.ADD_BATCH || overriddenAction.actionType === ActionType.SET_BATCH_STATE)
                    overriddenAction.state = batchAction.state;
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
                case ActionType.ADD_BATCH: this.addBatch(model, action as AddGeometryBatchAction); break;
                case ActionType.REMOVE_BATCH: this.removeBatch(model, action as RemoveGeometryBatchAction); break;
                case ActionType.SET_BATCH_STATE: this.setBatchState(model, action as SetBatchStateAction); break;
                case ActionType.UPDATE_FINISHED: model.onGeometryUpdateFinished(); break;
            }
            this._renderingManager.redraw();

            if (performance.now() - start > 4) return;
        }
    }

    addMaterials(modelId: string, materials: IMetaMaterial[]): void {
        if (!this._materials.has(modelId))
            this._materials.set(modelId, materials);
        else this._materials.get(modelId).push(...materials);
    }

    async addTexture(message: ITextureMessage): Promise<void> {
        const transparent = await this._materialFactory.addTexture(message.modelId, message.textureId, message.image, message.imageFormat);
        message.image = undefined; // avoid sending back
        message.transparent = transparent;
    }

    addTextTextures(message: ITextTextureMessage): void {

        // Generating textures:
        const textDescs = new Array(message.texts.length);
        for (let i=0; i<message.texts.length; ++i) {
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
        for (let i=0; i<textTextures.samples.length; ++i) {
            const desc = {} as TextTextureDescription;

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

    enableClipPlaneCuts(): void {
        this._materialFactory.enableClipPlaneCuts();
    }

    disableClipPlaneCuts(): void {
        this._materialFactory.disableClipPlaneCuts();
    }

    setModelClipping(modelId: string, isClippable: boolean): void {
        this._materialFactory.setMaterialClipping(modelId, isClippable);
    }

    private assignBatchParameters(object: GeometryObject3D, action: AddGeometryBatchAction): void {
        const geometry = object.geometry;

        object.userData = action.userData;

        object.matrixAutoUpdate = false;
        object.applyMatrix4(action.transform);
        object.matrix.copy(action.transform);

        geometry.boundingBox = new Box3().copy(action.boundingBox);
        geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());

        this.applyState(object, action);
    }

    public buildMesh(geometry: BufferGeometry, action: AddGeometryAction): Mesh {
        geometry.setIndex(new BufferAttribute(action.indices, 1));
        geometry.index.onUpload(this.disposeArray(geometry));
        geometry.setAttribute("position", new BufferAttribute(action.positions, 3));
        (geometry.attributes.position as BufferAttribute).onUpload(this.disposeArray(geometry));
        geometry.setAttribute("normal", new BufferAttribute(action.normals, 3, true));
        (geometry.attributes.normal as BufferAttribute).onUpload(this.disposeArray(geometry));

        if (action.ids) {
            geometry.setAttribute("id", new BufferAttribute(action.ids, 1, false));
            (geometry.attributes.id as BufferAttribute).onUpload(this.disposeArray(geometry));
        }
        if (action.uvs && action.uvs.length !== 0) {
            geometry.setAttribute("uv", new BufferAttribute(action.uvs, 2));
            (geometry.attributes.uv as BufferAttribute).onUpload(this.disposeArray(geometry));
        }

        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const meshMaterial = this._materialFactory.getMaterial(action, metaMaterial) as WVMeshMaterial;

        return new Mesh(geometry, this._materialFactory.toMaterialArray(meshMaterial));
    }

    public buildPoint(geometry: BufferGeometry, action: AddGeometryAction): Points {
        geometry.setAttribute("position", new BufferAttribute(action.positions, 3));
        (geometry.attributes.position as BufferAttribute).onUpload(this.disposeArray(geometry));
        if (action.pointUvs && action.pointUvs.length !== 0) {
            geometry.setAttribute("pointUv", new BufferAttribute(action.pointUvs, 4));
            (geometry.attributes.pointUv as BufferAttribute).onUpload(this.disposeArray(geometry));
        }
        if (action.pointSizes && action.pointSizes.length !== 0) {
            geometry.setAttribute("pointSize", new BufferAttribute(action.pointSizes, 4));
            (geometry.attributes.pointSize as BufferAttribute).onUpload(this.disposeArray(geometry));
        }

        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const pointMaterial = this._materialFactory.getMaterial(action, metaMaterial) as WVPointsMaterial;

        return new Points(geometry, this._materialFactory.toMaterialArray(pointMaterial));
    }

    public buildLine(geometry: BufferGeometry, action: AddGeometryAction): Line {
        const metaMaterial = this._materials.get(action.modelId)[action.materialId];
        const lineMaterial = this._materialFactory.getMaterial(action, metaMaterial) as WVLineMaterial;

        const object = new ThickLine(new InstancedBufferGeometry(), this._materialFactory.toMaterialArray(lineMaterial) as WVLineMaterial[]);

        const attr = new BufferAttribute(action.positions, 3);
        attr.onUpload(this.disposeArray(geometry));
        object.geometry.setAttribute("position", attr);

        if (lineMaterial.dashSize !== undefined) object.computeLineDistances();
        return object;
    }

    private setBatchState(model: TrimbimModel, action: SetBatchStateAction): void {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject) return; // TODO: thread worker is sending state changes for objects culled by lodding

        this.applyState(batchObject, action);
    }

    private applyState(object: GeometryObject3D, action: SetBatchStateAction | AddGeometryBatchAction): void {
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
            const newMaterials = (object.material as Material[]).slice(0, 2);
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

    private mergeMaterials(orig: IMetaMaterial, custom: IMetaMaterial): IMetaMaterial {
        const mat = Object.assign({}, orig);
        return Object.assign(mat, custom);
    }

    private getBatchId(batchObject: GeometryObject3D): string {
        return batchObject.userData && batchObject.userData.id !== undefined ? batchObject.userData.id.toString() : "";
    }

    private removeBatch(model: TrimbimModel, action: RemoveGeometryBatchAction): void {
        const batchObject = model._batches.get(action.batchId);
        if (!batchObject) return; // TODO: why??

        this.removeBatchObject(model, action.batchId, batchObject);
    }

    removeBatchObject(model: TrimbimModel, batchId: string | number, batchObject: GeometryObject3D): void {
        model.remove(batchObject);
        batchObject.geometry.dispose();
        model._batches.delete(batchId);
        this._selectionEffect.removeObject(model.name, batchId);
        if (this.batchChangeCallback)
            this.batchChangeCallback({action: "remove", modelId: model.name, objectId: batchObject.id});
    }

    private addBatch(model: TrimbimModel, action: AddGeometryBatchAction): void {
        const batchObject = this.buildObject(new BufferGeometry(), action);
        this.assignBatchParameters(batchObject, action);
        model.add(batchObject);
        model._batches.set(batchObject.userData.id, batchObject);
        if (this.batchChangeCallback)
            this.batchChangeCallback({action: "add", modelId: model.name, objectId: batchObject.id});
    }

    buildObject(geometry: BufferGeometry, action: AddGeometryAction): GeometryObject3D {
        if (action.objectType === ObjectType.MESH)
            return this.buildMesh(geometry, action);
        else if (action.objectType === ObjectType.LINE)
            return this.buildLine(geometry, action);
        else if (action.objectType === ObjectType.POINT)
            return this.buildPoint(geometry, action);
        else if (action.objectType === ObjectType.ATTENUATED_POINT)
            return this.buildPoint(geometry, action);
        else
            throw new Error("unsupported object type! " + action.objectType);
    }

    disposeMaterials(modelId: string): void {
        this._materials.delete(modelId);
        this._materialFactory.disposeModel(modelId);
    }

    subscribeBatchChanges(callback: (data: any) => void): void {
        this.batchChangeCallback = callback;
    }

    unsubscribeBatchChanges(): void {
        this.batchChangeCallback = undefined;
    }
}
