import { ModelBuilder } from "./Model/ModelBuilder";
import { TrimbimModel } from "./Model/TrimbimModel";
import { getFileBuffer } from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
import { WebglViewerPlugin } from "@technology/webgl-viewer/dist/esnext/WebglViewerPlugin";
import { ClipPlaneTool } from "./Tools/ClipPlaneTool";
import { TrimbimWorkerMessenger } from "./GeometryEngine/TrimbimWorkerMessenger";
import { EntityTransformTool } from "./Tools/EntityTransformTool";
import { Color } from "three";
import { SettingsDispatcher } from "@technology/webgl-viewer/dist/esnext/SettingsDispatcher";
export class TrimbimPlugin extends WebglViewerPlugin {
    constructor(settings) {
        super();
        this._processMessage = async (message) => {
            const model = this._trimbimModels.get(message.modelId);
            if (!model)
                return; // model is being unloaded
            await model.processMessage(message);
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
        this._trimbimSettingsDispatcher = new SettingsDispatcher(Object.assign({
            clipPlaneColor: new Color("#6A6977"),
            lodSetting: 1 /* Optimal */
        }, settings || {}));
    }
    get name() {
        return "trimbim";
    }
    get settings() {
        return this._trimbimSettingsDispatcher.settings;
    }
    set api(api) {
        this._api = api;
        this._modelBuilder = new ModelBuilder(this._api.selectionEffectPass, this._api.settingsDispatcher, this._api.renderingManager, this._api.camera, this._api.picker, this._api.textureGenerator);
        this._trimbimModels = this._modelBuilder.models;
        this._clipPlaneTool = new ClipPlaneTool(api.inputHandler, api, this._modelBuilder, this.settings);
        api.toolManager.addTool(this._clipPlaneTool);
        api.toolManager.addTool(new EntityTransformTool(api));
        api.camera.subscribe(() => this.updateCamera());
        this.subscribeKeyboardShortcuts();
        this.registerFormat();
        this.setupWorkers(this.getRootWorkersUrl());
    }
    applyQualityPreset(quality) {
        this.settings.lodSetting =
            quality === 1 /* HighQuality */ ? 0.5 /* High */ :
                quality === -1 /* HighPerformance */ ? 2 /* Low */ :
                    quality === -2 /* MaxPerformance */ ? 2 /* Low */ :
                        1 /* Optimal */;
        this.updateCamera();
    }
    subscribeKeyboardShortcuts() {
        this._api.inputHandler.keyDown$.subscribe((e) => {
            if (e.code === "KeyH") {
                for (const [modelId, entityIds] of this._api.selection) {
                    const model = this._trimbimModels.get(modelId);
                    if (model)
                        model.setVisibility(entityIds, false);
                }
            }
        });
    }
    getRootWorkersUrl() {
        let rootWorkersUrl = this.settings.workerUrl;
        if (!rootWorkersUrl) {
            // @ts-ignore will be replaced with import.meta.url by rollup
            rootWorkersUrl = window.DEFAULT_STATIC_ROOT_URL || "/";
            rootWorkersUrl += "dist/workers/";
        }
        return rootWorkersUrl;
    }
    registerFormat() {
        this._api.registry.register(this.isTrbFile, (file, options) => this.loadTrimbimFile(file, options));
        this._api.registry.register(this.isTrbUrl, (url, options) => this.loadTrimbimUrl(url, options));
        this._api.registry.register(this.isTrbBuffer, (buffer, options) => this.loadTrimbimBuffer(buffer, options));
    }
    async setupWorkers(rootWorkersUrl) {
        this._messenger = new TrimbimWorkerMessenger(this.makeSandboxUrl(rootWorkersUrl + "TrimbimWorker.js"), this._processMessage);
    }
    async makeSandboxUrl(url) {
        if (this._api.settingsDispatcher.settings.sandbox) {
            // fetch worker code and convert to object url, this allows using worker in iframe sandbox
            const blob = await (await fetch(url)).blob();
            url = URL.createObjectURL(blob);
        }
        return url;
    }
    isTrimbim(ref, options) {
        return this.isTrb(ref) || (options && this.isTrb(options.modelId));
    }
    isTrb(ref) {
        return /.*\.trb.*/.test(ref);
    }
    async updateCamera() {
        for (const model of this._trimbimModels.values())
            await model.updateCamera();
    }
    ;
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
    async createTrimbimModelFromBuffer(buffer, options) {
        const info = {};
        validateTrimBimFormat(buffer, info);
        const model = new TrimbimModel(options.modelId, this._api, this._modelBuilder, this._clipPlaneTool, this.settings, this._messenger, this._trimbimModels);
        model.pauseGeometryUpdate = options.pauseGeometryUpdate;
        await this.loadModelFromBuffer(model, buffer, options.editing);
        // trigger geometry build
        this.updateCamera();
        return model;
    }
    async loadTrimbimBuffer(buffer, options) {
        const model = await this.createTrimbimModelFromBuffer(buffer, options);
        await this._api.models.add(model);
        return model;
    }
    getModels() {
        return Array.from(this._trimbimModels.values());
    }
    async createModelBufferFromUrl(url) {
        return (await fetch(url, { credentials: 'same-origin' })).arrayBuffer();
    }
    async loadModelFromBuffer(model, buffer, editing) {
        try {
            this._trimbimModels.set(model.modelId, model);
            await model.load(buffer, editing);
        }
        catch (e) {
            this._trimbimModels.delete(model.modelId);
            throw e;
        }
    }
    subscribeBatchChanges(callback) {
        this._modelBuilder.subscribeBatchChanges(callback);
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