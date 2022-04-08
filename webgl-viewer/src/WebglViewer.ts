import {ToolManager} from "./Tools/ToolManager";
import {RenderingManager} from "./Rendering/RenderingManager";
import {Picker} from "./Picker/Picker";
import {EventDispatcher} from "./EventDispatcher";
import {HtmlElementPositioner} from "./HtmlElementPositioner";
import {Models} from "./Models";
import {Registry} from "./Registry";
import {InputHandler} from "./InputHandler";

import {Settings, LengthUnit, LoadOptions, QualityPreset, Tool, ImageMimeType} from "./common";
import {Color, Object3D, Scene, Vector2} from "three";
import {Api} from "./Api";
import {Selection} from "./Selection";

import {WVCamera} from "./Rendering/WVCamera";
import {QualityAwarePlugin, WebglViewerPlugin} from "./WebglViewerPlugin";
import {ApiContainer} from "./ApiContainer";
import {XRManager} from "./Rendering/XRManager";
import {Model} from "./Model";
import {version} from "./Version";
import {Cursor3D} from "./Picker/Cursor3D";
import {Analytics} from "./Analytics";
import {PublicCamera} from "./PublicCamera";
import { TextureGenerator } from "./Helpers/TextureGenerator";
import {Vector3Const} from "./Helpers/common-utils";
import {SettingsDispatcher} from "./SettingsDispatcher";

export class WebglViewer extends HTMLElement {
    #api: Api;
    #publicCamera: PublicCamera;

    /** @deprecated backward compatibility */
    private get _api(): Api {
        return this.#api;
    }

    constructor(settings?: Settings) {
        super();
        // tslint:disable-next-line:no-console
        console.log(`web3d build version: ${version}`);

        const settingsDispatcher = new SettingsDispatcher<Settings>(Object.assign({
            background: {topColor: new Color("#FFFFFF"), bottomColor: new Color("#AAAAAA")},
            color: new Color("#000000"),
            lengthUnit: LengthUnit.m,
            decimals: 2,
            backgroundRotation: 0,
            darkModeMaterials: false,
            globalOpacity: 1,
            vertexInterpolationMaterials: false,
            progressiveRendering: true,
            renderEdges: true,
            debugVerticesColor: new Color("#029be5"),
            debugWireframeColor: new Color("#ffffff"),
            ssao: true,
            clippingHighlight: true,
            clippingHighlightColor: new Color("#ffcc00"),
            orderIndependentTransparency: true,
            transparencyPeelsCount: 2,
            hoverHighlightEnabled: false,
            antialias: undefined, // undefined === automatic
            xrCompatible: false,
            useWebgl2: true,
            animationTime: 500,
            selectionColor: new Color("#ffcc00"),
            hoverColor: new Color("#0000ff"),
            staticRootUrl: undefined,
            snapDistance: 12,
            navigationSnapDistance: 50,
            analyticsEnabled: true,
            sandbox: false,
        } as Settings, settings || {}));

        this.#initializeApi(settingsDispatcher);
        this.#api.analytics.addViewerErrorStackKeyword(this.constructor.name);
    }

    async initWebgpu(): Promise<void> {
        await this.#api.renderingManager.initWebgpu();
    }

    get settings(): Settings {
        return this.#api.settingsDispatcher.settings;
    }

    /** @deprecated use applyQualityPreset */
    activateQualityPreset(quality: QualityPreset): void {
        this.applyQualityPreset(quality);
    }

    applyQualityPreset(quality: QualityPreset): void {
        quality = Math.max(Math.min(quality, QualityPreset.HighQuality), QualityPreset.MaxPerformance);

        if (quality === QualityPreset.HighQuality) {
            this.settings.progressiveRendering = false;
            this.settings.antialias = true;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 4;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === QualityPreset.Optimal) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 2;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === QualityPreset.HighPerformance) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 1;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === QualityPreset.MaxPerformance) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = false;
            this.settings.renderEdges = false;
            this.settings.ssao = false;
            this.settings.orderIndependentTransparency = false;
            this.settings.vertexInterpolationMaterials = true;
            this.settings.clippingHighlight = false;
        }

        for (const p in this.plugins) {
            const plugin = this.plugins[p] as any as QualityAwarePlugin;
            if (plugin.applyQualityPreset) plugin.applyQualityPreset(quality);
        }
    }

    /** @deprecated use settings.globalOpacity */
    get globalOpacity(): number {
        return this.settings.globalOpacity;
    }

    /** @deprecated use settings.globalOpacity */
    set globalOpacity(value: number) {
        this.settings.globalOpacity = value;
    }

    addPlugin(p: WebglViewerPlugin): WebglViewer {
        const plugin = p as WebglViewerPlugin;
        plugin.api = this.#api;
        if (this.plugins[plugin.name]) throw Error(`Plugin ${plugin.name} is already initialized`);
        if (plugin.version !== version) throw Error(`Plugin version mismatch ${plugin.version}`);
        this.plugins[plugin.name] = plugin;

        this.#api.analytics.addViewerErrorStackKeyword(plugin.constructor.name);
        return this;
    }

    async load(ref: any, options: LoadOptions = {}): Promise<Model> {
        options.fitToView = options.fitToView !== undefined ? options.fitToView : true;

        const loader = Array.from(this.#api.registry.LUT.entries()).find(pair => pair[0](ref, options));
        if (!loader)
            throw new Error(`Unknown model type: ${ref}`);

        const model = await loader[1](ref, options);

        if (options.transform) model.transform(options.transform);
        if (options.fitToView) {
            const box = this.#api.models.worldBoundingBox.value;
            this.#api.camera.fitToView(box, this.#api.settingsDispatcher.settings.animationTime);
        }

        this.#api.renderingManager.redraw();
        this.#api.analytics.logLoadEvent(model.name);
        return model;
    }

    async unload(modelId: string, options?: LoadOptions): Promise<void> {
        options = options || { fitToView: true };
        modelId = options.modelId || modelId;

        await this.#api.models.remove(modelId);
        if (options.fitToView)
            this.#api.camera.fitToView(this.#api.models.worldBoundingBox.value, this.#api.settingsDispatcher.settings.animationTime);
        else
            this.#api.renderingManager.redraw();
    }

    getModel<T extends Model>(modelId: string, type?: new (...params: any) => T): T {
        const model = this.#api.models.get(modelId);
        return type === undefined || model instanceof type ? model as T : undefined;
    }

    getModels(): Model[] {
        return Array.from(this.#api.models.getIterable());
    }

    #initializeApi(settingsDispatcher: SettingsDispatcher<Settings>): void {
        const api: Api = {};
        this.#api = api;
        api.registry = new Registry();
        Object3D.DefaultUp.copy(Vector3Const.up);

        // @ts-ignore will be replaced with import.meta.url by rollup
        api.staticRootUrl = settingsDispatcher.settings.staticRootUrl || window.DEFAULT_STATIC_ROOT_URL || "/";

        api.container = document.createElement("main");
        api.container.setAttribute("id", "content");
        api.container.appendChild(document.createElement("canvas"));

        api.eventDispatcher = new EventDispatcher(this);
        api.settingsDispatcher = settingsDispatcher;
        api.scene = new Scene();

        api.selection = new Selection();
        api.selection.startSelectionEventEmitter(api.eventDispatcher);
        api.models = new Models(api.scene, api.selection);
        api.plugins = new ApiContainer<WebglViewerPlugin>();

        api.camera = new WVCamera(this.#api);

        api.renderingManager = new RenderingManager(api);
        api.picker = new Picker(api.camera, api.models, api.container, api.settingsDispatcher, api.renderingManager);
        api.htmlElementPositioner = new HtmlElementPositioner(api);

        api.inputHandler = new InputHandler(
            api.picker,
            api.container
        );

        this.#publicCamera = new PublicCamera(api.camera, api.models, api.settingsDispatcher);
        api.cursor = new Cursor3D(api);

        api.toolManager = new ToolManager(api, this.#publicCamera);

        api.models.worldBoundingBox.subscribe(() => api.renderingManager.redraw());
        api.models.worldBoundingBox.subscribe(aabb => api.picker.setWorldBoundingBox(aabb));
        api.analytics = new Analytics(api.settingsDispatcher);

        api.textureGenerator = new TextureGenerator();

        this.createShadowDom();
        this.#api.renderingManager.start();
    }

    private createShadowDom(): void {
        this.attachShadow({mode: 'open'});
        // noinspection CssInvalidPropertyValue
        this.shadowRoot.innerHTML += `
            <style>
                :host {
                    display: block;
                    box-sizing: border-box;
                    height: 100%;
                    width: 100%;
                }

                main {
                    box-sizing: border-box;
                    height: 100%;
                    width: 100%;
                    cursor: default;
                    overflow: hidden;
                    position: relative;
                }

                canvas {
                    width: 100%;
                    height: 100%;
                    display: block;
                    position: relative;
                }

                .grab {
                    cursor: -webkit-grab !important;
                    cursor: -moz-grab !important;
                    cursor: grab !important;
                }

                .grabbing {
                    cursor: -webkit-grabbing !important;
                    cursor: -moz-grabbing !important;
                    cursor: grabbing !important;
                }

                .default {
                    cursor: default;
                }
            </style>`;
        this.shadowRoot.appendChild(this.#api.container);
    }

    set activeTool(tool: string) {
        this.#api.toolManager.activeTool = tool;
    }

    get activeTool(): string {
        return this.#api.toolManager.activeTool;
    }

    get tools(): ApiContainer<Tool> {
        return this.#api.toolManager.tools;
    }

    get plugins(): ApiContainer<WebglViewerPlugin> {
        return this.#api.plugins;
    }

    async screenshot(size?: Vector2, type?: ImageMimeType, quality?: number): Promise<Blob> {
        return this.#api.renderingManager.screenshot(size, type, quality);
    }

    get selection(): Selection {
        return this.#api.selection;
    }

    get camera(): PublicCamera {
        return this.#publicCamera;
    }

    get xr(): XRManager {
        return this.#api.renderingManager.xr;
    }

    /** @deprecated use this.xr */
    get vr(): XRManager {
        return this.xr;
    }
}

// Using eval to allow code to be removed by tree-shaking during build
// tslint:disable-next-line:no-eval
eval("if (window.customElements && typeof WebglViewer !== 'undefined') window.customElements.define('webgl-viewer', WebglViewer)");
