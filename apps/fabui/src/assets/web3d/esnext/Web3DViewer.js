import { ToolManager } from "./Tools/ToolManager.js";
import { RenderingManager } from "./Rendering/RenderingManager.js";
import { Picker } from "./Picker/Picker.js";
import { EventDispatcher } from "./EventDispatcher.js";
import { HtmlElementPositioner } from "./HtmlElementPositioner.js";
import { Models } from "./Models.js";
import { Registry } from "./Registry.js";
import { InputHandler } from "./InputHandler.js";
import { Object3D, Scene } from "three";
import { Selection } from "./Selection.js";
import { Web3DCamera } from "./Rendering/Web3DCamera.js";
import { ApiContainer } from "./ApiContainer.js";
import { version } from "./Version.js";
import { Cursor3D } from "./Picker/Cursor3D.js";
import { Analytics } from "./Analytics.js";
import { PublicCamera } from "./PublicCamera.js";
import { TextureGenerator } from "./Helpers/TextureGenerator.js";
import { Vector3Const } from "./Helpers/common-utils.js";
import { SettingsDispatcher } from "./SettingsDispatcher.js";
import { Vector3, Quaternion, Matrix4, Euler, Box3, Vector2, Line3, Ray, Triangle, Spherical, Cylindrical, Plane, Frustum, Sphere, Matrix3, Box2, Vector4, Color, NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping, LinearSRGBColorSpace, SRGBColorSpace, } from "three";
const threeMath = { Vector3, Quaternion, Matrix4, Euler, Box3, Vector2, Line3, Ray, Triangle, Spherical, Cylindrical, Plane, Frustum, Sphere, Matrix3, Box2, Vector4, Color,
    NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping,
    LinearSRGBColorSpace, SRGBColorSpace,
};
export class Web3DViewer extends HTMLElement {
    #api;
    #publicCamera;
    constructor(settings) {
        super();
        console.log(`web3d build version: ${version}`);
        // Make math classes available in window context for tests and debugging
        Object.assign(window, threeMath);
        // Auto dispose on GC
        const registry = new FinalizationRegistry(() => this.dispose());
        registry.register(this, undefined);
        const settingsDispatcher = new SettingsDispatcher(Object.assign({
            background: { topColor: new Color("#FFFFFF"), bottomColor: new Color("#AAAAAA") },
            color: new Color("#000000"),
            lengthUnit: "m" /* LengthUnit.m */,
            decimals: 2,
            backgroundAlpha: 1,
            backgroundRotation: 0,
            darkModeMaterials: false,
            globalOpacity: 1,
            forceDoubleSideMaterials: false,
            vertexInterpolationMaterials: false,
            progressiveRendering: true,
            renderEdges: true,
            debugVerticesColor: new Color("#029be5"),
            ssao: true,
            clippingHighlight: true,
            clippingHighlightColor: new Color("#00F5C4"),
            orderIndependentTransparency: true,
            transparencyPeelsCount: 2,
            hoverHighlightEnabled: false,
            msaa: false,
            fxaa: undefined, // undefined === automatic
            animationTime: 500,
            selectionColor: new Color("#ffcc00"),
            hoverColor: new Color("#0000ff"),
            staticRootUrl: undefined,
            snapDistance: 12,
            navigationSnapDistance: 24,
            analyticsEnabled: false,
            sandbox: false,
            clipPlaneColor: new Color("#6A6977"),
            snapTooltipConfig: { enabled: true, delay: 200 }
        }, settings || {}));
        this.#initializeApi(settingsDispatcher);
        // Defocus input elements when web3d is clicked
        this.addEventListener("pointerup", () => {
            if (document.activeElement instanceof HTMLElement)
                document.activeElement.blur();
        });
        this.#api.analytics.addViewerErrorStackKeyword(this.constructor.name);
    }
    get settings() {
        return this.#api.settingsDispatcher.settings;
    }
    applyQualityPreset(quality) {
        quality = Math.max(Math.min(quality, 1 /* QualityPreset.HighQuality */), -2 /* QualityPreset.MaxPerformance */);
        if (quality === 1 /* QualityPreset.HighQuality */) {
            this.settings.progressiveRendering = false;
            this.settings.fxaa = true;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 4;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === 0 /* QualityPreset.Optimal */) {
            this.settings.progressiveRendering = true;
            this.settings.fxaa = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = true;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 2;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === -1 /* QualityPreset.HighPerformance */) {
            this.settings.progressiveRendering = true;
            this.settings.fxaa = undefined;
            this.settings.renderEdges = true;
            this.settings.ssao = false;
            this.settings.orderIndependentTransparency = true;
            this.settings.transparencyPeelsCount = 1;
            this.settings.vertexInterpolationMaterials = false;
            this.settings.clippingHighlight = true;
        }
        else if (quality === -2 /* QualityPreset.MaxPerformance */) {
            this.settings.progressiveRendering = true;
            this.settings.fxaa = false;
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
    isCubeBackground() {
        return this.#api.renderingManager.composer.isCubeBackground();
    }
    set renderingEnabled(enabled) {
        this.#api.renderingManager.enabled = enabled;
    }
    get renderingEnabled() {
        return this.#api.renderingManager.enabled;
    }
    addPlugin(p) {
        const plugin = p;
        plugin.api = this.#api;
        if (this.plugins[plugin.name])
            throw Error(`Plugin ${plugin.name} is already initialized`);
        if (plugin.version !== version)
            throw Error(`Plugin version mismatch ${plugin.version}`);
        this.plugins[plugin.name] = plugin;
        this.#api.analytics.addViewerErrorStackKeyword(plugin.constructor.name);
        return this;
    }
    async load(ref, options = {}) {
        options.fitToView = options.fitToView ?? true;
        const loader = Array.from(this.#api.registry.LUT.entries()).find(pair => pair[0](ref, options));
        if (!loader)
            throw new Error(`Unknown model type: ${ref}`);
        const model = await loader[1](ref, options);
        if (options.transform)
            model.transform(options.transform);
        if (options.fitToView) {
            const box = this.#api.models.worldBoundingBox.value;
            this.#api.camera.fitToView(box, this.#api.settingsDispatcher.settings.animationTime);
        }
        this.#api.renderingManager.redraw();
        this.#api.analytics.logLoadEvent(model.modelId);
        return model;
    }
    async unload(modelId, options) {
        options = options || { fitToView: true };
        modelId = options.modelId || modelId;
        await this.#api.models.remove(modelId);
        if (options.fitToView)
            this.#api.camera.fitToView(this.#api.models.worldBoundingBox.value, this.#api.settingsDispatcher.settings.animationTime);
        else
            this.#api.renderingManager.redraw();
    }
    getModel(modelId, type) {
        const model = this.#api.models.get(modelId);
        return type === undefined || model instanceof type ? model : undefined;
    }
    getModels(type) {
        return this.#api.models.getModels(type);
    }
    getWorldBoundingBox() {
        return this.#api.models.worldBoundingBox.value;
    }
    #initializeApi(settingsDispatcher) {
        const api = {};
        this.#api = api;
        api.registry = new Registry();
        Object3D.DEFAULT_UP.copy(Vector3Const.up);
        // @ts-ignore
        api.staticRootUrl = settingsDispatcher.settings.staticRootUrl || window.DEFAULT_STATIC_ROOT_URL || "/"; // will be replaced with import.meta.url by rollup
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
        api.camera = new Web3DCamera(this.#api);
        api.renderingManager = new RenderingManager(api);
        api.picker = new Picker(api.camera, api.models, api.container, api.settingsDispatcher, api.renderingManager);
        api.htmlElementPositioner = new HtmlElementPositioner(api);
        api.inputHandler = new InputHandler(api.picker, api.container);
        this.#publicCamera = new PublicCamera(api.camera, api.models, api.settingsDispatcher);
        api.cursor = new Cursor3D(api);
        api.toolManager = new ToolManager(api, this.#publicCamera);
        api.models.worldBoundingBox.subscribe(() => api.renderingManager.redraw());
        api.models.worldBoundingBox.subscribe(aabb => api.picker.setWorldBoundingBox(aabb));
        api.analytics = new Analytics(api.settingsDispatcher);
        api.textureGenerator = new TextureGenerator();
        this.#createShadowDom();
        this.#api.renderingManager.start();
    }
    #createShadowDom() {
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
                    overflow: hidden;
                    position: relative;
                }

                canvas {
                    width: 100%;
                    height: 100%;
                    display: block;
                    position: relative;
                }
            </style>`;
        this.shadowRoot.appendChild(this.#api.container);
    }
    set activeTool(tool) {
        this.#api.toolManager.activeTool = tool;
    }
    get activeTool() {
        return this.#api.toolManager.activeTool;
    }
    get tools() {
        return this.#api.toolManager.tools;
    }
    get plugins() {
        return this.#api.plugins;
    }
    async screenshot(size, type, quality) {
        return this.#api.renderingManager.screenshot(size, type, quality);
    }
    readColorBuffer() {
        return this.#api.renderingManager.readColorBuffer();
    }
    readNormalBuffer() {
        return this.#api.renderingManager.readNormalBuffer();
    }
    readDepthBuffer() {
        return this.#api.renderingManager.readDepthBuffer();
    }
    get selection() {
        return this.#api.selection;
    }
    get camera() {
        return this.#publicCamera;
    }
    get width() {
        return this.#api.renderingManager.width;
    }
    get height() {
        return this.#api.renderingManager.height;
    }
    get xr() {
        return this.#api.renderingManager.xr;
    }
    waitForRender() {
        this.#api.renderingManager.redraw();
        return this.#api.renderingManager.waitForRender();
    }
    dispose() {
        this.#api.renderingManager.enabled = false; // stop rendering loop
        this.#api.cursor.unsubscribe();
        for (const m of this.#api.models.getModels())
            m.dispose();
        this.#api.renderingManager.renderer.dispose();
        this.#api.renderingManager.composer.dispose();
        this.#api.renderingManager.renderer.forceContextLoss();
        this.#api.inputHandler.dispose();
        this.#api.picker.dispose();
        if (this.parentElement)
            this.parentElement.removeChild(this);
        this.#api.analytics.dispose();
    }
}
// Register custom element, append number suffix if name is already taken by another version of web3d
let suffix = "";
while (true) {
    const elConstructor = window.customElements.get("web3d-viewer" + suffix);
    if (!elConstructor) {
        window.customElements.define("web3d-viewer" + suffix, Web3DViewer);
        break;
    }
    if (elConstructor === Web3DViewer)
        break;
    suffix = String(Number(suffix) + 1);
}
//# sourceMappingURL=Web3DViewer.js.map