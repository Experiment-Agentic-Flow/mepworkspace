import { ModelBuilder } from "./Model/ModelBuilder";
import { Api } from "@technology/webgl-viewer/dist/esnext/Viewer/Api";
import { TrimbimModel } from "./Model/TrimbimModel";
import { Entity, EntityInfo, MessageType } from "./GeometryEngine/ThreadWorkerMessages";
import {
    getFileBuffer,
    ITrimBIMValidationInfo,
    transformModel
} from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import * as interfaces from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Frustum, Matrix4, Vector3 } from "three";
import { WebglViewerPlugin } from "@technology/webgl-viewer/dist/esnext/Viewer/WebglViewerPlugin";
import {
    HierarchyOptions,
    HierarchyType,
    Material,
    PropertyDefinition,
    Query,
    TrimbimPickPriority,
    TrimbimPlugin as ITrimbimPlugin,
    TrimbimSettings
} from "./interfaces";
import { ClipPlaneTool } from "./Tools/ClipPlaneTool";
import { ThreadWorkerMessenger } from "./GeometryEngine/ThreadWorkerMessenger";
import { flatbuffers } from "flatbuffers";
import { LoadOptions } from "@technology/webgl-viewer/dist/esnext/interfaces";

export class TrimbimPlugin extends WebglViewerPlugin implements ITrimbimPlugin {
    private _trimbimModels: Map<string, TrimbimModel>;
    private _api: Api;
    private _modelBuilder: ModelBuilder;
    private _messenger: ThreadWorkerMessenger;
    private _clipPlaneTool: ClipPlaneTool;

    get name(): string {
        return "trimbim";
    }

    constructor(public settings?: TrimbimSettings) {
        super();
        if (this.settings === undefined) this.settings = {};
    }

    set api(api: Api) {
        this._api = api;

        let workerUrl = this.settings.workerRootUrl ? this.settings.workerRootUrl : api.settings.staticRootUrl;
        // @ts-ignore will be replaced with import.meta.url by rollup
        if (!workerUrl) workerUrl = window.DEFAULT_STATIC_ROOT_URL || "/";
        workerUrl = workerUrl + "dist/workers/threadworker.min.js";

        this._modelBuilder = new ModelBuilder(this._api.selectionEffectPass, this._api.settings, this.settings, this._api.renderingManager, this._api.camera, this._api.htmlElementPositioner, this._api.picker);
        this._trimbimModels = this._modelBuilder.models;
        this._clipPlaneTool = new ClipPlaneTool(api.inputHandler, api, this._modelBuilder);
        api.toolManager.addTool(this._clipPlaneTool);

        api.camera.subscribe(() => this.updateCamera(api.camera.frustum, api.camera.position));
        api.registry.register(
            this.isTrbFile,
            (file: File, options) => this.loadTrimbimFile(file, options),
            ref => this.unload(ref)
        );
        api.registry.register(
            this.isTrbUrl,
            (url: string, options) => this.loadTrimbimUrl(url, options),
            ref => this.unload(ref)
        );
        api.registry.register(
            this.isTrbBuffer,
            (buffer: ArrayBuffer, options) => this.loadTrimbimBuffer(buffer, options),
            ref => this.unload(ref)
        );
        this._setupWorkers(workerUrl);
    }

    private _setupWorkers(url: string): void {
        const worker = new Worker(url);
        this._messenger = new ThreadWorkerMessenger(worker, this._api.analytics, this._processMessage);
        worker.onerror = error => this._api.eventDispatcher.error(error.message);
    }

    private _processMessage = (message: any) => {
        const model = this._trimbimModels.get(message.modelId);
        if (!model) return; // model is being unloaded

        switch (message.type) {
            case MessageType.UPDATE_GEOMETRY: model.updateGeometry(message); break;
            case MessageType.UPDATE_MATERIAL: model.addMaterial(message); break;
        }
    };

    private isTrbFile = (ref: File, options: LoadOptions): boolean => {
        return ref instanceof Blob && this.isTrimbim(ref.name, options);
    };

    private isTrbBuffer = (ref: ArrayBuffer, options: LoadOptions): boolean => {
        return ref instanceof ArrayBuffer && this.isTrimbim(undefined, options);
    };

    private isTrbUrl = (ref: string, options: LoadOptions): boolean => {
        return typeof ref === "string" && this.isTrimbim(ref, options);
    };

    private isTrimbim(ref: string, options: LoadOptions): boolean {
        return this.isTrb(ref) || (options && this.isTrb(options.modelId));
    }

    private isTrb(ref: string): boolean {
        return /.*\.trb.*/.test(ref);
    }

    private async updateCamera(frustum: Frustum, position: Vector3): Promise<void> {
        for (const model of this._trimbimModels.values())
            await model.updateCamera(frustum, position);
    };

    /**
     * @deprecated use getModel().transform() instead
     * Used to set the position, rotation and scale of a model.
     * @param  {string} modelId
     * @param  {Matrix4} matrix
     */
    transform(modelId: string, matrix: interfaces.Matrix4): void {
        const model = this._getModel(modelId);
        transformModel(model, matrix);
    }

    private async loadTrimbimFile(file: File, options: interfaces.LoadOptions): Promise<TrimbimModel> {
        if (options.modelId === undefined) options.modelId = file.name;
        const buffer = await getFileBuffer(file);
        return this.loadTrimbimBuffer(buffer, options);
    }

    private async loadTrimbimUrl(path: string, options: interfaces.LoadOptions): Promise<TrimbimModel> {
        if (options.modelId === undefined) options.modelId = path;
        const buffer = await this.createModelBufferFromUrl(path);
        return this.loadTrimbimBuffer(buffer, options);
    }

    private async loadTrimbimBuffer(buffer: ArrayBuffer, options: interfaces.LoadOptions): Promise<TrimbimModel> {
        if (this._trimbimModels.has(options.modelId))
            throw new Error("A model with the same id is already loaded.");
        const info: ITrimBIMValidationInfo = {};
        validateTrimBimFormat(buffer, info);
        const model = await this.createModel(options.modelId, buffer);
        this._api.models.add(model);
        transformModel(model, options.transform);
        return model;
    }

    private async unload(modelId: string): Promise<void> {
        const model = this._getModel(modelId);
        this._trimbimModels.delete(modelId);
        this._api.models.remove(model);
        await model.dispose();
        this._api.renderingManager.redraw();
    }

    /**
     * @deprecated use getModel().resetMaterial() instead
     */
    async resetMaterial(modelId?: string, entityIds?: number[]): Promise<void> {
        if (entityIds && entityIds.length > 0 && !modelId)
            throw new TypeError(`EntityIds cannot be defined while modelId isn't`);

        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetMaterial(entityIds)));
    }

    /**
     * @deprecated use getModel().resetVisibility() instead
     */
    async resetVisibility(modelId?: string): Promise<void> {
        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetVisibility()));
    }

    /**
     * @deprecated use getModel().setVisibility() instead
     */
    setVisibility({ modelId, entityIds, visible }: { modelId?: string; entityIds?: number[]; visible: boolean; }): Promise<any> {
        if (visible === undefined) throw new TypeError("visible needs to be defined");
        if (entityIds && entityIds.length > 0 && !modelId)
            throw new TypeError(`EntityIds cannot be defined while modelId isn't`);

        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];

        if (entityIds && entityIds.length === 0) {
            return Promise.resolve(new Array(models.length).fill(true));
        }

        return Promise.all(models.map(m => m.setVisibility(visible, entityIds)));
    }

    /**
     * @deprecated use getModel().getVisibleEntityIds() instead
     */
    getVisibleEntityIds(modelId: string, visible: boolean): Promise<number[]> {
        const model = this._getModel(modelId);
        return model.getVisibleEntityIds(visible);
    }

    /**
     * @deprecated use getModel().setMaterial() instead
     */
    setMaterial({ modelId, entityIds, material }: { modelId?: string; entityIds?: number[]; material: Material; }): Promise<any> {
        if (!material) throw new TypeError("Material needs to be defined");
        if (entityIds && entityIds.length > 0 && !modelId)
            throw new TypeError(`EntityIds cannot be defined while modelId isn't`);

        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];

        if (entityIds && entityIds.length === 0) {
            return Promise.resolve(new Array(models.length).fill(true));
        }

        const promises = models.map(model => model.setMaterial(material, entityIds));
        return Promise.all(promises);
    }

    /**
     * @deprecated use getModel().resetPickPriority() instead
     */
    async resetPickPriority(modelId?: string): Promise<void> {
        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetPickPriority()));
    }

    /**
     * @deprecated use getModel().setPickPriority() instead
     */
    setPickPriority({ modelId, entityIds, pickPriority }: { modelId?: string; entityIds?: number[]; pickPriority: TrimbimPickPriority; }): Promise<any> {
        if (entityIds && entityIds.length > 0 && !modelId)
            throw new TypeError(`EntityIds cannot be defined while modelId isn't`);

        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];

        if (entityIds && entityIds.length === 0) {
            return Promise.resolve(new Array(models.length).fill(true));
        }

        return Promise.all(models.map(m => m.setPickPriority(pickPriority, entityIds)));
    }

    /**
     * @deprecated use getModel().guidsToEntityIds() instead
     */
    getEntityIds(modelId: string, guids: string[]): Promise<number[]> {
        const model = this._getModel(modelId);
        return model.guidsToEntityIds(guids);
    }

    /**
     * @deprecated use getModel().getEntityInfo() instead
     */
    getEntityInfo(modelId: string, entityId: number, hierarchyType?: HierarchyType): Promise<EntityInfo> {
        const model = this._getModel(modelId);
        return model.getEntityInfo(entityId, hierarchyType);
    }

    /**
     * @deprecated use getModel().getHierarchy() instead
     */
    getHierarchy(modelId: string, type: HierarchyType, options?: HierarchyOptions): Promise<EntityInfo[]> {
        const model = this._getModel(modelId);
        return model.getHierarchy(type, options);
    }

    /**
     * @deprecated use getModel().getPropertySetNames() instead
     */
    getPropertySetNames(modelId: string): Promise<string[]> {
        const model = this._getModel(modelId);
        return model.getPropertySetNames();
    }

    /**
     * @deprecated use getModel().getPropertyDefinitions() instead
     */
    getPropertyDefinitions(modelId: string, propertySetName: string): Promise<PropertyDefinition[]> {
        const model = this._getModel(modelId);
        return model.getPropertyDefinitions(propertySetName);
    }

    /**
     * @deprecated use getModel().getPropertyValues() instead
     */
    getPropertyValues(modelId: string, propertyName: string): Promise<Array<string | number | flatbuffers.Long>> {
        const model = this._getModel(modelId);
        return model.getPropertyValues(propertyName);
    }

    /**
     * @deprecated use getModel().getEntityIdsByQuery() instead
     */
    getEntityIdsByQuery(modelId: string, conditions: any): Promise<number[]> {
        const model = this._getModel(modelId);
        return model.getEntityIdsByQuery(conditions);
    }

    /**
     * @deprecated use getModel().getEntities() instead
     */
    getEntities(modelId: string, entityIds: number[]): Promise<Entity[]> {
        const model = this._getModel(modelId);
        return model.getEntities(entityIds);
    }

    /**
     * @deprecated use WebglViewer.selection and TrimbimPlugin.getModel().getEntities()
     */
    getSelectedEntities(): Promise<{ modelId: string; entities: Entity[] }[]> {
        return Promise.all(
            Array.from(this._trimbimModels.keys())
                .filter(modelId => this._api.selection.has(modelId))
                .map(modelId => {
                    const entityIds = this._api.selection.get(modelId);
                    const model = this._trimbimModels.get(modelId);
                    return model
                        .getEntities(entityIds)
                        .then(entities => ({ modelId, entities }));
                })
        );
    }

    /**
     * @deprecated use getModel().query() instead
     */
    query(query: Query): Promise<Query> {
        const model = this._getModel(query.modelId);
        return model.query(query);
    }

    getModelIds(): string[] {
        return Array.from(this._trimbimModels.keys());
    }

    getModel(modelId: string): TrimbimModel {
        return this._trimbimModels.get(modelId);
    }

    /**
     * @deprecated use getModel() instead
     */
    private _getModel(modelId: string): TrimbimModel {
        if (this._trimbimModels.has(modelId)) {
            return this._trimbimModels.get(modelId);
        } else {
            throw new Error(`Unknown model ${modelId}`);
        }
    }

    private async createModelBufferFromUrl(url: string): Promise<ArrayBuffer> {
        return new Promise((resolve, reject) => {
            const r = new XMLHttpRequest();
            r.open("GET", url, true);
            r.withCredentials = true;
            r.responseType = "arraybuffer";
            r.onload = () => resolve(r.response);
            r.onerror = () => reject("Error loading " + url);
            r.send();
        });
    }

    private async createModel(modelId: string, buffer: ArrayBuffer): Promise<TrimbimModel> {
        const model = new TrimbimModel(modelId, this._api, this._modelBuilder, this._clipPlaneTool, this.settings, this._messenger);
        try {
            this._trimbimModels.set(modelId, model);
            await model.load(buffer);
        }
        catch (e) {
            this._trimbimModels.delete(modelId);
            throw e;
        }
        return model;
    }
}

/**
 * Checks if the arraybuffer has a size and TRB magic number
 * @param arrayBuffer
 * @param out
 * @param requiredVersion
 */
function validateTrimBimFormat(arrayBuffer: ArrayBuffer | SharedArrayBuffer, out: ITrimBIMValidationInfo, requiredVersion: number = 8): void {
    if (arrayBuffer.byteLength < 10)
        throw new Error("File size is too small to be a TrimBIM");

    if ("TextDecoder" in window) {
        const arr = new Uint8Array(arrayBuffer, 4, 6);
        const version = new TextDecoder().decode(arr);

        if (!version.includes("TRB"))
            throw new Error("The file is not a TrimBIM file");

        const versionNumber = /\d+/.exec(version)[0];

        if (!versionNumber || Number(versionNumber) < requiredVersion)
            throw new Error(`The TrimBIM plugin only supports TrimBIM ${requiredVersion} or newer, it received TrimBIM ${versionNumber}.`);

        if (out) {
            out.version = version;
            out.versionNumber = Number(versionNumber);
        }
    } else {
        console.warn(
            "This browser does not support TextDecoder, the trimbim file cannot be fully validated."
        );
    }
}
