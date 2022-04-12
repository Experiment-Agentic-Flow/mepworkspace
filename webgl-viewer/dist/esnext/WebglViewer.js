var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _WebglViewer_instances, _WebglViewer_api, _WebglViewer_publicCamera, _WebglViewer_initializeApi;
import { ToolManager } from "./Tools/ToolManager";
import { RenderingManager } from "./Rendering/RenderingManager";
import { Picker } from "./Picker/Picker";
import { EventDispatcher } from "./EventDispatcher";
import { HtmlElementPositioner } from "./HtmlElementPositioner";
import { Models } from "./Models";
import { Registry } from "./Registry";
import { InputHandler } from "./InputHandler";
import { Color, Object3D, Scene } from "three";
import { Selection } from "./Selection";
import { WVCamera } from "./Rendering/WVCamera";
import { ApiContainer } from "./ApiContainer";
import { version } from "./Version";
import { Cursor3D } from "./Picker/Cursor3D";
import { Analytics } from "./Analytics";
import { PublicCamera } from "./PublicCamera";
import { TextureGenerator } from "./Helpers/TextureGenerator";
import { Vector3Const } from "./Helpers/common-utils";
import { SettingsDispatcher } from "./SettingsDispatcher";
export class WebglViewer extends HTMLElement {
    constructor(settings) {
        super();
        _WebglViewer_instances.add(this);
        _WebglViewer_api.set(this, void 0);
        _WebglViewer_publicCamera.set(this, void 0);
        // tslint:disable-next-line:no-console
        console.log(`web3d build version: ${version}`);
        const settingsDispatcher = new SettingsDispatcher(Object.assign({
            background: { topColor: new Color("#FFFFFF"), bottomColor: new Color("#AAAAAA") },
            color: new Color("#000000"),
            lengthUnit: "m" /* m */,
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
            antialias: undefined,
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
        }, settings || {}));
        __classPrivateFieldGet(this, _WebglViewer_instances, "m", _WebglViewer_initializeApi).call(this, settingsDispatcher);
        __classPrivateFieldGet(this, _WebglViewer_api, "f").analytics.addViewerErrorStackKeyword(this.constructor.name);
    }
    /** @deprecated backward compatibility */
    get _api() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f");
    }
    async initWebgpu() {
        await __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.initWebgpu();
    }
    get settings() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").settingsDispatcher.settings;
    }
    /** @deprecated use applyQualityPreset */
    activateQualityPreset(quality) {
        this.applyQualityPreset(quality);
    }
    applyQualityPreset(quality) {
        quality = Math.max(Math.min(quality, 1 /* HighQuality */), -2 /* MaxPerformance */);
        if (quality === 1 /* HighQuality */) {
            this.settings.progressiveRendering = false;
            this.settings.antialias = true;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 4;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === 0 /* Optimal */) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 2;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === -1 /* HighPerformance */) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 1;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === -2 /* MaxPerformance */) {
            this.settings.progressiveRendering = true;
            this.settings.antialias = false;
            this.settings.renderEdges = false;
            this.settings.ssao = false;
            this.settings.orderIndependentTransparency = false;
            this.settings.vertexInterpolationMaterials = true;
            this.settings.clippingHighlight = false;
        }
        for (const p in this.plugins) {
            const plugin = this.plugins[p];
            if (plugin.applyQualityPreset)
                plugin.applyQualityPreset(quality);
        }
    }
    /** @deprecated use settings.globalOpacity */
    get globalOpacity() {
        return this.settings.globalOpacity;
    }
    /** @deprecated use settings.globalOpacity */
    set globalOpacity(value) {
        this.settings.globalOpacity = value;
    }
    addPlugin(p) {
        const plugin = p;
        plugin.api = __classPrivateFieldGet(this, _WebglViewer_api, "f");
        if (this.plugins[plugin.name])
            throw Error(`Plugin ${plugin.name} is already initialized`);
        if (plugin.version !== version)
            throw Error(`Plugin version mismatch ${plugin.version}`);
        this.plugins[plugin.name] = plugin;
        __classPrivateFieldGet(this, _WebglViewer_api, "f").analytics.addViewerErrorStackKeyword(plugin.constructor.name);
        return this;
    }
    async load(ref, options = {}) {
        options.fitToView = options.fitToView !== undefined ? options.fitToView : true;
        const loader = Array.from(__classPrivateFieldGet(this, _WebglViewer_api, "f").registry.LUT.entries()).find(pair => pair[0](ref, options));
        if (!loader)
            throw new Error(`Unknown model type: ${ref}`);
        const model = await loader[1](ref, options);
        if (options.transform)
            model.transform(options.transform);
        if (options.fitToView) {
            const box = __classPrivateFieldGet(this, _WebglViewer_api, "f").models.worldBoundingBox.value;
            __classPrivateFieldGet(this, _WebglViewer_api, "f").camera.fitToView(box, __classPrivateFieldGet(this, _WebglViewer_api, "f").settingsDispatcher.settings.animationTime);
        }
        __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.redraw();
        __classPrivateFieldGet(this, _WebglViewer_api, "f").analytics.logLoadEvent(model.name);
        return model;
    }
    async unload(modelId, options) {
        options = options || { fitToView: true };
        modelId = options.modelId || modelId;
        await __classPrivateFieldGet(this, _WebglViewer_api, "f").models.remove(modelId);
        if (options.fitToView)
            __classPrivateFieldGet(this, _WebglViewer_api, "f").camera.fitToView(__classPrivateFieldGet(this, _WebglViewer_api, "f").models.worldBoundingBox.value, __classPrivateFieldGet(this, _WebglViewer_api, "f").settingsDispatcher.settings.animationTime);
        else
            __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.redraw();
    }
    getModel(modelId, type) {
        const model = __classPrivateFieldGet(this, _WebglViewer_api, "f").models.get(modelId);
        return type === undefined || model instanceof type ? model : undefined;
    }
    getModels() {
        return Array.from(__classPrivateFieldGet(this, _WebglViewer_api, "f").models.getIterable());
    }
    createShadowDom() {
        this.attachShadow({ mode: 'open' });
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
        this.shadowRoot.appendChild(__classPrivateFieldGet(this, _WebglViewer_api, "f").container);
    }
    set activeTool(tool) {
        __classPrivateFieldGet(this, _WebglViewer_api, "f").toolManager.activeTool = tool;
    }
    get activeTool() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").toolManager.activeTool;
    }
    get tools() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").toolManager.tools;
    }
    get plugins() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").plugins;
    }
    async screenshot(size, type, quality) {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.screenshot(size, type, quality);
    }
    get selection() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").selection;
    }
    get camera() {
        return __classPrivateFieldGet(this, _WebglViewer_publicCamera, "f");
    }
    get xr() {
        return __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.xr;
    }
    /** @deprecated use this.xr */
    get vr() {
        return this.xr;
    }
}
_WebglViewer_api = new WeakMap(), _WebglViewer_publicCamera = new WeakMap(), _WebglViewer_instances = new WeakSet(), _WebglViewer_initializeApi = function _WebglViewer_initializeApi(settingsDispatcher) {
    const api = {};
    __classPrivateFieldSet(this, _WebglViewer_api, api, "f");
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
    api.plugins = new ApiContainer();
    api.camera = new WVCamera(__classPrivateFieldGet(this, _WebglViewer_api, "f"));
    api.renderingManager = new RenderingManager(api);
    api.picker = new Picker(api.camera, api.models, api.container, api.settingsDispatcher, api.renderingManager);
    api.htmlElementPositioner = new HtmlElementPositioner(api);
    api.inputHandler = new InputHandler(api.picker, api.container);
    __classPrivateFieldSet(this, _WebglViewer_publicCamera, new PublicCamera(api.camera, api.models, api.settingsDispatcher), "f");
    api.cursor = new Cursor3D(api);
    api.toolManager = new ToolManager(api, __classPrivateFieldGet(this, _WebglViewer_publicCamera, "f"));
    api.models.worldBoundingBox.subscribe(() => api.renderingManager.redraw());
    api.models.worldBoundingBox.subscribe(aabb => api.picker.setWorldBoundingBox(aabb));
    api.analytics = new Analytics(api.settingsDispatcher);
    api.textureGenerator = new TextureGenerator();
    this.createShadowDom();
    __classPrivateFieldGet(this, _WebglViewer_api, "f").renderingManager.start();
};
// Using eval to allow code to be removed by tree-shaking during build
// tslint:disable-next-line:no-eval
eval("if (window.customElements && typeof WebglViewer !== 'undefined') window.customElements.define('webgl-viewer', WebglViewer)");
//# sourceMappingURL=WebglViewer.js.map