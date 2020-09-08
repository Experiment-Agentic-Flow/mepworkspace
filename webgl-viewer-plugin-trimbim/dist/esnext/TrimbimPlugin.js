import { ModelBuilder } from "./Model/ModelBuilder";
import { TrimbimModel } from "./Model/TrimbimModel";
import { getFileBuffer, transformModel } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { WebglViewerPlugin } from "@technology/webgl-viewer/dist/esnext/Viewer/WebglViewerPlugin";
import { ClipPlaneTool } from "./Tools/ClipPlaneTool";
import { ThreadWorkerMessenger } from "./GeometryEngine/ThreadWorkerMessenger";
export class TrimbimPlugin extends WebglViewerPlugin {
    constructor(settings) {
        super();
        this.settings = settings;
        this._processMessage = (message) => {
            const model = this._trimbimModels.get(message.modelId);
            if (!model)
                return; // model is being unloaded
            switch (message.type) {
                case 0 /* UPDATE_GEOMETRY */:
                    model.updateGeometry(message);
                    break;
                case 1 /* UPDATE_MATERIAL */:
                    model.addMaterial(message);
                    break;
            }
        };
        this.isTrbFile = (ref, options) => {
            return ref instanceof Blob && this.isTrimbim(ref.name, options);
        };
        this.isTrbBuffer = (ref, options) => {
            return ref instanceof ArrayBuffer && this.isTrimbim(undefined, options);
        };
        this.isTrbUrl = (ref, options) => {
            return typeof ref === "string" && this.isTrimbim(ref, options);
        };
        if (this.settings === undefined)
            this.settings = {};
    }
    get name() {
        return "trimbim";
    }
    set api(api) {
        this._api = api;
        let workerUrl = this.settings.workerRootUrl ? this.settings.workerRootUrl : api.settings.staticRootUrl;
        // @ts-ignore will be replaced with import.meta.url by rollup
        if (!workerUrl)
            workerUrl = window.DEFAULT_STATIC_ROOT_URL || "/";
        workerUrl = workerUrl + "dist/workers/threadworker.min.js";
        this._modelBuilder = new ModelBuilder(this._api.selectionEffectPass, this._api.settings, this.settings, this._api.renderingManager, this._api.camera, this._api.htmlElementPositioner, this._api.picker);
        this._trimbimModels = this._modelBuilder.models;
        this._clipPlaneTool = new ClipPlaneTool(api.inputHandler, api, this._modelBuilder);
        api.toolManager.addTool(this._clipPlaneTool);
        api.camera.subscribe(() => this.updateCamera(api.camera.frustum, api.camera.position));
        api.registry.register(this.isTrbFile, (file, options) => this.loadTrimbimFile(file, options), ref => this.unload(ref));
        api.registry.register(this.isTrbUrl, (url, options) => this.loadTrimbimUrl(url, options), ref => this.unload(ref));
        api.registry.register(this.isTrbBuffer, (buffer, options) => this.loadTrimbimBuffer(buffer, options), ref => this.unload(ref));
        this._setupWorkers(workerUrl);
    }
    _setupWorkers(url) {
        const worker = new Worker(url);
        this._messenger = new ThreadWorkerMessenger(worker, this._api.analytics, this._processMessage);
        worker.onerror = error => this._api.eventDispatcher.error(error.message);
    }
    isTrimbim(ref, options) {
        return this.isTrb(ref) || (options && this.isTrb(options.modelId));
    }
    isTrb(ref) {
        return /.*\.trb.*/.test(ref);
    }
    async updateCamera(frustum, position) {
        for (const model of this._trimbimModels.values())
            await model.updateCamera(frustum, position);
    }
    ;
    /**
     * @deprecated use getModel().transform() instead
     * Used to set the position, rotation and scale of a model.
     * @param  {string} modelId
     * @param  {Matrix4} matrix
     */
    transform(modelId, matrix) {
        const model = this._getModel(modelId);
        transformModel(model, matrix);
    }
    async loadTrimbimFile(file, options) {
        if (options.modelId === undefined)
            options.modelId = file.name;
        const buffer = await getFileBuffer(file);
        return this.loadTrimbimBuffer(buffer, options);
    }
    async loadTrimbimUrl(path, options) {
        if (options.modelId === undefined)
            options.modelId = path;
        const buffer = await this.createModelBufferFromUrl(path);
        return this.loadTrimbimBuffer(buffer, options);
    }
    async loadTrimbimBuffer(buffer, options) {
        if (this._trimbimModels.has(options.modelId))
            throw new Error("A model with the same id is already loaded.");
        const info = {};
        validateTrimBimFormat(buffer, info);
        const model = await this.createModel(options.modelId, buffer);
        this._api.models.add(model);
        transformModel(model, options.transform);
        return model;
    }
    async unload(modelId) {
        const model = this._getModel(modelId);
        this._trimbimModels.delete(modelId);
        this._api.models.remove(model);
        await model.dispose();
        this._api.renderingManager.redraw();
    }
    /**
     * @deprecated use getModel().resetMaterial() instead
     */
    async resetMaterial(modelId, entityIds) {
        if (entityIds && entityIds.length > 0 && !modelId)
            throw new TypeError(`EntityIds cannot be defined while modelId isn't`);
        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetMaterial(entityIds)));
    }
    /**
     * @deprecated use getModel().resetVisibility() instead
     */
    async resetVisibility(modelId) {
        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetVisibility()));
    }
    /**
     * @deprecated use getModel().setVisibility() instead
     */
    setVisibility({ modelId, entityIds, visible }) {
        if (visible === undefined)
            throw new TypeError("visible needs to be defined");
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
    getVisibleEntityIds(modelId, visible) {
        const model = this._getModel(modelId);
        return model.getVisibleEntityIds(visible);
    }
    /**
     * @deprecated use getModel().setMaterial() instead
     */
    setMaterial({ modelId, entityIds, material }) {
        if (!material)
            throw new TypeError("Material needs to be defined");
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
    async resetPickPriority(modelId) {
        const models = modelId ? [this._getModel(modelId)] : [...this._trimbimModels.values()];
        await Promise.all(models.map(m => m.resetPickPriority()));
    }
    /**
     * @deprecated use getModel().setPickPriority() instead
     */
    setPickPriority({ modelId, entityIds, pickPriority }) {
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
    getEntityIds(modelId, guids) {
        const model = this._getModel(modelId);
        return model.guidsToEntityIds(guids);
    }
    /**
     * @deprecated use getModel().getEntityInfo() instead
     */
    getEntityInfo(modelId, entityId, hierarchyType) {
        const model = this._getModel(modelId);
        return model.getEntityInfo(entityId, hierarchyType);
    }
    /**
     * @deprecated use getModel().getHierarchy() instead
     */
    getHierarchy(modelId, type, options) {
        const model = this._getModel(modelId);
        return model.getHierarchy(type, options);
    }
    /**
     * @deprecated use getModel().getPropertySetNames() instead
     */
    getPropertySetNames(modelId) {
        const model = this._getModel(modelId);
        return model.getPropertySetNames();
    }
    /**
     * @deprecated use getModel().getPropertyDefinitions() instead
     */
    getPropertyDefinitions(modelId, propertySetName) {
        const model = this._getModel(modelId);
        return model.getPropertyDefinitions(propertySetName);
    }
    /**
     * @deprecated use getModel().getPropertyValues() instead
     */
    getPropertyValues(modelId, propertyName) {
        const model = this._getModel(modelId);
        return model.getPropertyValues(propertyName);
    }
    /**
     * @deprecated use getModel().getEntityIdsByQuery() instead
     */
    getEntityIdsByQuery(modelId, conditions) {
        const model = this._getModel(modelId);
        return model.getEntityIdsByQuery(conditions);
    }
    /**
     * @deprecated use getModel().getEntities() instead
     */
    getEntities(modelId, entityIds) {
        const model = this._getModel(modelId);
        return model.getEntities(entityIds);
    }
    /**
     * @deprecated use WebglViewer.selection and TrimbimPlugin.getModel().getEntities()
     */
    getSelectedEntities() {
        return Promise.all(Array.from(this._trimbimModels.keys())
            .filter(modelId => this._api.selection.has(modelId))
            .map(modelId => {
            const entityIds = this._api.selection.get(modelId);
            const model = this._trimbimModels.get(modelId);
            return model
                .getEntities(entityIds)
                .then(entities => ({ modelId, entities }));
        }));
    }
    /**
     * @deprecated use getModel().query() instead
     */
    query(query) {
        const model = this._getModel(query.modelId);
        return model.query(query);
    }
    getModelIds() {
        return Array.from(this._trimbimModels.keys());
    }
    getModel(modelId) {
        return this._trimbimModels.get(modelId);
    }
    /**
     * @deprecated use getModel() instead
     */
    _getModel(modelId) {
        if (this._trimbimModels.has(modelId)) {
            return this._trimbimModels.get(modelId);
        }
        else {
            throw new Error(`Unknown model ${modelId}`);
        }
    }
    async createModelBufferFromUrl(url) {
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
    async createModel(modelId, buffer) {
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
function validateTrimBimFormat(arrayBuffer, out, requiredVersion = 8) {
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
    }
    else {
        console.warn("This browser does not support TextDecoder, the trimbim file cannot be fully validated.");
    }
}
//# sourceMappingURL=TrimbimPlugin.js.map