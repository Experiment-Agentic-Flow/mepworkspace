import { ModelBuilder } from "./Model/ModelBuilder.js";
import { TrimbimModel } from "./Model/TrimbimModel.js";
import { getFileBuffer, getRootWorkerUrl } from "@technology/web3d/dist/esnext/Helpers/utils.js";
import { Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { TrimbimWorkerMessenger } from "./GeometryEngine/TrimbimWorkerMessenger.js";
import { EntityTransformTool } from "./Tools/EntityTransformTool.js";
import { SettingsDispatcher } from "@technology/web3d/dist/esnext/SettingsDispatcher.js";
import { AlignmentNavigationTool } from "./Tools/AlignmentNavigationTool.js";
import { Color } from "three";
export class TrimbimPlugin extends Web3DPlugin {
    #trimbimModels;
    #api;
    #modelBuilder;
    #messenger;
    #trimbimSettingsDispatcher;
    get name() {
        return "trimbim";
    }
    get settings() {
        return this.#trimbimSettingsDispatcher.settings;
    }
    constructor(settings) {
        super();
        this.#trimbimSettingsDispatcher = new SettingsDispatcher(Object.assign({
            clipPlaneColor: new Color("#6A6977"),
            lodSetting: 1 /* LODSetting.Optimal */,
            surfaceSmoothing: true
        }, settings || {}));
    }
    #clipPlaneCutsEnabled = false;
    set api(api) {
        this.#api = api;
        this.#modelBuilder = new ModelBuilder(this.#api.selectionEffectPass, this.#api.settingsDispatcher, this.#api.renderingManager, this.#api.camera, this.#api.picker, this.#api.textureGenerator, this.#api.settingsDispatcher.settings.useWebgpu);
        this.#trimbimModels = this.#modelBuilder.models;
        this.#api.settingsDispatcher.subscribe("intersectingClipPlanes", () => this.#updateIntersectingClipPlanesSetting());
        // TODO: remove when TrimbimSettings.clipPlaneColor removed
        this.#trimbimSettingsDispatcher.subscribe("clipPlaneColor", () => api.settingsDispatcher.settings.clipPlaneColor = this.#trimbimSettingsDispatcher.settings.clipPlaneColor);
        this.#api.renderingManager.addBeforeRenderListener(() => {
            if (this.#api.renderingManager.clippingPlanes.length > 0 && !this.#clipPlaneCutsEnabled) {
                this.#clipPlaneCutsEnabled = true;
                this.#modelBuilder.enableClipPlaneCuts();
            }
            else if (this.#api.renderingManager.clippingPlanes.length === 0 && this.#clipPlaneCutsEnabled) {
                this.#clipPlaneCutsEnabled = false;
                this.#modelBuilder.disableClipPlaneCuts();
            }
        });
        const alignmentNavigationTool = new AlignmentNavigationTool(api);
        api.toolManager.addTool(new EntityTransformTool(api));
        api.toolManager.addTool(alignmentNavigationTool);
        // Override the remove method to intercept calls
        const originalModels = api.models;
        const originalRemove = originalModels.remove.bind(originalModels);
        originalModels.remove = function (modelId) {
            const result = originalRemove(modelId);
            alignmentNavigationTool.removeModel(modelId);
            return result;
        };
        api.camera.subscribe(() => this.#updateCamera());
        this.#subscribeKeyboardShortcuts();
        this.#registerFormat();
        this.#setupWorkers(getRootWorkerUrl(this.settings));
    }
    #updateIntersectingClipPlanesSetting() {
        this.#modelBuilder.intersectingClipPlanes = this.#api.settingsDispatcher.settings.intersectingClipPlanes;
    }
    applyQualityPreset(quality) {
        this.settings.lodSetting =
            quality === 1 /* QualityPreset.HighQuality */ ? 0.5 /* LODSetting.High */ :
                quality === -1 /* QualityPreset.HighPerformance */ ? 2 /* LODSetting.Low */ :
                    quality === -2 /* QualityPreset.MaxPerformance */ ? 2 /* LODSetting.Low */ :
                        1 /* LODSetting.Optimal */;
        this.#updateCamera();
    }
    #subscribeKeyboardShortcuts() {
        this.#api.inputHandler.keyDown$.subscribe(async (e) => {
            if (e.code === "KeyH") {
                for (const [modelId, entityIds] of this.#api.selection) {
                    const model = this.#trimbimModels.get(modelId);
                    if (model)
                        model.setVisibility(entityIds, !(await model.getVisibility([entityIds[0]]))[0]);
                }
            }
        });
    }
    #registerFormat() {
        this.#api.registry.register(this.#isTrbFile, (file, options) => this.#loadTrimbimFile(file, options));
        this.#api.registry.register(this.#isTrbUrl, (url, options) => this.#loadTrimbimUrl(url, options));
        this.#api.registry.register(this.#isTrbBuffer, (buffer, options) => this.loadBuffer(buffer, options));
    }
    async #setupWorkers(rootWorkersUrl) {
        this.#messenger = new TrimbimWorkerMessenger(this.#makeSandboxUrl(rootWorkersUrl + "TrimbimWorker.js"), m => this.#processMessage(m));
    }
    async #makeSandboxUrl(url) {
        if (this.#api.settingsDispatcher.settings.sandbox) {
            // fetch worker code and convert to data url, this allows using worker in iframe sandbox
            const scriptStr = await (await fetch(url)).text();
            url = `data:application/javascript,${encodeURIComponent(scriptStr)}`;
        }
        return url;
    }
    async #processMessage(message) {
        const model = this.#trimbimModels.get(message.modelId);
        if (!model)
            return; // model is being unloaded
        await model.processMessage(message);
    }
    #isTrbFile = (ref, options) => {
        return ref instanceof Blob && this.#isTrimbim(ref.name, options);
    };
    #isTrbBuffer = (ref, options) => {
        return (ref instanceof ArrayBuffer || window.SharedArrayBuffer && ref instanceof SharedArrayBuffer) && this.#isTrimbim(undefined, options);
    };
    #isTrbUrl = (ref, options) => {
        return typeof ref === "string" && this.#isTrimbim(ref, options);
    };
    #isTrimbim(ref, options) {
        return this.#isTrb(ref) || (options && this.#isTrb(options.modelId));
    }
    #isTrb(ref) {
        return /.*\.trb.*/.test(ref);
    }
    async #updateCamera() {
        for (const model of this.#trimbimModels.values())
            await model.updateCamera();
    }
    async #loadTrimbimFile(file, options) {
        if (options.modelId === undefined)
            options.modelId = file.name;
        const buffer = await getFileBuffer(file);
        return this.loadBuffer(buffer, options);
    }
    async #loadTrimbimUrl(path, options) {
        if (options.modelId === undefined)
            options.modelId = path;
        const buffer = await this.#createModelBufferFromUrl(path);
        return this.loadBuffer(buffer, options);
    }
    async createFromBuffer(buffer, options) {
        validateTrimBimFormat(buffer);
        const model = new TrimbimModel(options.modelId, this.#api, this.#modelBuilder, this.settings, this.#messenger, this.#trimbimModels);
        model.pauseGeometryUpdate = options.pauseGeometryUpdate;
        await this.#loadModelFromBuffer(model, buffer, options);
        // trigger geometry build
        this.#updateCamera();
        return model;
    }
    async loadBuffer(buffer, options) {
        const model = await this.createFromBuffer(buffer, options);
        this.#api.models.add(model);
        return model;
    }
    getModels() {
        return Array.from(this.#trimbimModels.values());
    }
    async #createModelBufferFromUrl(url) {
        return (await fetch(url, { credentials: "same-origin" })).arrayBuffer();
    }
    async #loadModelFromBuffer(model, buffer, loadOptions) {
        try {
            this.#trimbimModels.set(model.modelId, model);
            await model.load(buffer, loadOptions);
        }
        catch (e) {
            this.#trimbimModels.delete(model.modelId);
            throw e;
        }
    }
}
/**
 * Checks if the arraybuffer has a size and TRB magic number
 */
function validateTrimBimFormat(arrayBuffer, requiredVersion = 8) {
    if (window.SharedArrayBuffer && arrayBuffer instanceof SharedArrayBuffer) // TextDecoder dont understand shared :(
        return;
    if (arrayBuffer.byteLength < 10)
        throw new Error("File size is too small to be a TrimBIM");
    const arr = new Uint8Array(arrayBuffer, 4, 6);
    const version = new TextDecoder().decode(arr);
    if (!version.includes("TRB"))
        throw new Error("The file is not a TrimBIM file");
    const versionNumber = /\d+/.exec(version)[0];
    if (!versionNumber || Number(versionNumber) < requiredVersion)
        throw new Error(`The TrimBIM plugin only supports TrimBIM ${requiredVersion} or newer, it received TrimBIM ${versionNumber}.`);
}
//# sourceMappingURL=TrimbimPlugin.js.map