import {ModelBuilder} from "./Model/ModelBuilder";
import {TrimbimModel} from "./Model/TrimbimModel";
import {
    IMessage,
    ITextTextureMessage,
    ITextureMessage,
    ITrimbimMaterialsMessage,
    MessageType,
    UpdateGeometryMessage
} from "./GeometryEngine/WorkerMessages";
import {getFileBuffer, ITrimBIMValidationInfo} from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
import {QualityAwarePlugin, WebglViewerPlugin} from "@technology/webgl-viewer/dist/esnext/WebglViewerPlugin";
import {LODSetting, TrimbimLoadOptions, TrimbimSettings} from "./common";
import {ClipPlaneTool} from "./Tools/ClipPlaneTool";
import {TrimbimWorkerMessenger} from "./GeometryEngine/TrimbimWorkerMessenger";
import {Api} from "@technology/webgl-viewer/dist/esnext/Api";
import {EntityTransformTool} from "./Tools/EntityTransformTool";
import {Color} from "three";
import {SettingsDispatcher} from "@technology/webgl-viewer/dist/esnext/SettingsDispatcher";
import {QualityPreset} from "@technology/webgl-viewer/dist/esnext/common";

export class TrimbimPlugin extends WebglViewerPlugin implements QualityAwarePlugin {
    protected _trimbimModels: Map<string, TrimbimModel>;
    protected _api: Api;
    protected _modelBuilder: ModelBuilder;
    protected _messenger: TrimbimWorkerMessenger;
    protected _clipPlaneTool: ClipPlaneTool;
    protected _trimbimSettingsDispatcher: SettingsDispatcher<TrimbimSettings>;

    get name(): string {
        return "trimbim";
    }

    get settings(): TrimbimSettings {
        return this._trimbimSettingsDispatcher.settings;
    }

    constructor(settings?: TrimbimSettings) {
        super();

        this._trimbimSettingsDispatcher = new SettingsDispatcher<TrimbimSettings>(Object.assign({
            clipPlaneColor: new Color("#6A6977"),
            lodSetting: LODSetting.Optimal
        } as TrimbimSettings, settings || {}));
    }

    set api(api: Api) {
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

    applyQualityPreset(quality: QualityPreset): void {
        this.settings.lodSetting =
            quality === QualityPreset.HighQuality ? LODSetting.High :
            quality === QualityPreset.HighPerformance ? LODSetting.Low :
            quality === QualityPreset.MaxPerformance ? LODSetting.Low :
            LODSetting.Optimal;
        this.updateCamera();
    }

    private subscribeKeyboardShortcuts(): void {
        this._api.inputHandler.keyDown$.subscribe((e) => {
            if (e.code === "KeyH") {
                for (const [modelId, entityIds] of this._api.selection) {
                    const model = this._trimbimModels.get(modelId);
                    if (model) model.setVisibility(entityIds, false);
                }
            }
        });
    }

    private getRootWorkersUrl(): string {
        let rootWorkersUrl = this.settings.workerUrl;
        if (!rootWorkersUrl) {
            // @ts-ignore will be replaced with import.meta.url by rollup
            rootWorkersUrl = window.DEFAULT_STATIC_ROOT_URL || "/";
            rootWorkersUrl += "dist/workers/";
        }
        return rootWorkersUrl;
    }

    protected registerFormat(): void {
        this._api.registry.register(this.isTrbFile, (file: File, options: TrimbimLoadOptions) => this.loadTrimbimFile(file, options));
        this._api.registry.register(this.isTrbUrl, (url: string, options: TrimbimLoadOptions) => this.loadTrimbimUrl(url, options));
        this._api.registry.register(this.isTrbBuffer, (buffer: ArrayBuffer, options: TrimbimLoadOptions) => this.loadTrimbimBuffer(buffer, options));
    }

    protected async setupWorkers(rootWorkersUrl: string): Promise<void> {
        this._messenger = new TrimbimWorkerMessenger(this.makeSandboxUrl(rootWorkersUrl + "TrimbimWorker.js"), this._processMessage);
    }

    protected async makeSandboxUrl(url: string): Promise<string> {
        if (this._api.settingsDispatcher.settings.sandbox) {
            // fetch worker code and convert to object url, this allows using worker in iframe sandbox
            const blob = await (await fetch(url)).blob();
            url = URL.createObjectURL(blob);
        }
        return url;
    }

    protected _processMessage = async (message: IMessage) => {
        const model = this._trimbimModels.get(message.modelId);
        if (!model) return; // model is being unloaded

        await model.processMessage(message);
    }

    private isTrbFile = (ref: File, options: TrimbimLoadOptions): boolean => {
        return ref instanceof Blob && this.isTrimbim(ref.name, options);
    }

    private isTrbBuffer = (ref: ArrayBuffer, options: TrimbimLoadOptions): boolean => {
        return ref instanceof ArrayBuffer && this.isTrimbim(undefined, options);
    }

    protected isTrbUrl = (ref: string, options: TrimbimLoadOptions): boolean => {
        return typeof ref === "string" && this.isTrimbim(ref, options);
    };

    private isTrimbim(ref: string, options: TrimbimLoadOptions): boolean {
        return this.isTrb(ref) || (options && this.isTrb(options.modelId));
    }

    private isTrb(ref: string): boolean {
        return /.*\.trb.*/.test(ref);
    }

    protected async updateCamera(): Promise<void> {
        for (const model of this._trimbimModels.values())
            await model.updateCamera();
    };

    private async loadTrimbimFile(file: File, options: TrimbimLoadOptions): Promise<TrimbimModel> {
        if (options.modelId === undefined) options.modelId = file.name;
        const buffer = await getFileBuffer(file);
        return this.loadTrimbimBuffer(buffer, options);
    }

    private async loadTrimbimUrl(path: string, options: TrimbimLoadOptions): Promise<TrimbimModel> {
        if (options.modelId === undefined) options.modelId = path;
        const buffer = await this.createModelBufferFromUrl(path);
        return this.loadTrimbimBuffer(buffer, options);
    }

    async createTrimbimModelFromBuffer(buffer: ArrayBuffer, options: TrimbimLoadOptions): Promise<TrimbimModel> {
        const info: ITrimBIMValidationInfo = {};
        validateTrimBimFormat(buffer, info);
        const model = new TrimbimModel(options.modelId, this._api, this._modelBuilder, this._clipPlaneTool, this.settings, this._messenger, this._trimbimModels);
        model.pauseGeometryUpdate = options.pauseGeometryUpdate;
        await this.loadModelFromBuffer(model, buffer, options.editing);
        // trigger geometry build
        this.updateCamera();
        return model;
    }

    private async loadTrimbimBuffer(buffer: ArrayBuffer, options: TrimbimLoadOptions): Promise<TrimbimModel> {
        const model = await this.createTrimbimModelFromBuffer(buffer, options);
        await this._api.models.add(model);
        return model;
    }

    getModels(): TrimbimModel[] {
        return Array.from(this._trimbimModels.values());
    }

    protected async createModelBufferFromUrl(url: string): Promise<ArrayBuffer> {
        return (await fetch(url, {credentials: 'same-origin'})).arrayBuffer();
    }

    protected async loadModelFromBuffer(model: TrimbimModel, buffer: ArrayBuffer, editing: boolean): Promise<void> {
        try {
            this._trimbimModels.set(model.modelId, model);
            await model.load(buffer, editing);
        }
        catch (e) {
            this._trimbimModels.delete(model.modelId);
            throw e;
        }
    }

    subscribeBatchChanges(callback: (data: any) => void): void {
        this._modelBuilder.subscribeBatchChanges(callback)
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
