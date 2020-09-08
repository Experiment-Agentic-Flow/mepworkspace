import { html, LitElement } from "lit-element";
import { ToolManager } from "./Tools/ToolManager";
import { RenderingManager } from "./Rendering/RenderingManager";
import { Picker } from "./Picker/Picker";
import { EventDispatcher } from "./EventDispatcher";
import { HtmlElementPositioner } from "./HtmlElementPositioner";
import { Models } from "./Models";
import { Registry } from "./Registry";
import { InputHandler } from "./InputHandler";
import { Box3, Scene, Vector3, Quaternion, Matrix4 } from "three";
import { Selection } from "./Selection";
import { CameraSubject } from "./CameraSubject";
import { PointIconManager } from "./Icons/PointIconManager";
import { Settings } from "./Settings";
import { ApiContainer } from "./ApiContainer";
import { version } from "./Version";
import { Cursor3D } from "./Picker/Cursor3D";
import { Analytics } from "./Analytics";
export class WebglViewer extends LitElement {
    constructor(settings) {
        super();
        // tslint:disable-next-line:no-console
        console.log("%c🌍 Welcome commander 🌍", "font-size:24px;color:#4558c9;");
        // tslint:disable-next-line:no-console
        console.log(`webgl-viewer build version: ${version}`);
        const settingsManager = new Settings();
        Object.assign(settingsManager, settings || {});
        this.whenReady = new Promise((resolve) => {
            this._resolveReady = resolve;
        });
        this._initializeApi(settingsManager);
        this._api.analytics.addViewerErrorStackKeyword(this.constructor.name);
    }
    render() {
        // noinspection CssInvalidPropertyValue
        return html `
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
    }
    get settings() {
        return this._api.settings;
    }
    get globalOpacity() {
        return this._api.renderingManager.globalOpacity;
    }
    set globalOpacity(value) {
        this._api.renderingManager.globalOpacity = value;
    }
    addPlugin(plugin) {
        plugin.api = this._api;
        if (this.plugins[plugin.name])
            throw Error(`Plugin ${plugin.name} is already initialized`);
        if (plugin.version !== version)
            throw Error(`Plugin version mismatch ${plugin.version}`);
        this.plugins[plugin.name] = plugin;
        this._api.analytics.addViewerErrorStackKeyword(plugin.constructor.name);
        return this;
    }
    /**
     * Loads a model using any of the existing plugins.
     * @param  {string|File} ref is an identifier used to load a model.
     * @param  {Object} options?
     * @param  {Matrix4} options.transform? transform the model using 4x4 matrix.
     * @param  {Boolean} options.resetCamera? will fit all models to view after load.
     * @returns Promise
     */
    async load(ref, options = {}) {
        options.fitToView = options.fitToView !== undefined ? options.fitToView : true;
        const loader = Array.from(this._api.registry.LUT.entries()).find(pair => pair[0](ref, options));
        if (!loader)
            throw new Error(`Unknown model type: ${ref}`);
        const model = await loader[1].load(ref, options);
        if (options.fitToView) {
            const box = this._api.models.worldBoundingBox.value;
            this._api.camera.fitToView(box, this._api.settings.animationTime).catch(() => { });
        }
        else {
            // trigger geometry update without moving camera
            this._api.camera.next(this._api.camera.value);
        }
        this._api.renderingManager.redraw();
        this._api.analytics.logLoadEvent(model.name);
    }
    /**
     * Unloads loaded model.
     * @param  {string|File} ref is an identifier used to unload a model.
     * @param  {Object} options?
     */
    async unload(ref, options) {
        options = options || { fitToView: true };
        for (const pair of this._api.registry.LUT) {
            if (pair[0](ref, options)) {
                await pair[1].unload(ref, options);
                this.selection.delete(ref);
                if (options.fitToView)
                    this._api.camera.fitToView(this._api.models.worldBoundingBox.value, this._api.settings.animationTime).catch(() => { });
                this._api.renderingManager.redraw();
                return;
            }
        }
        throw new Error(`model ${ref} not found`);
    }
    getModel(modelId) {
        return this._api.models.get(modelId);
    }
    _initializeApi(settings) {
        this.initApiForJsdom();
        const api = this._api;
        // @ts-ignore will be replaced with import.meta.url by rollup
        api.staticRootUrl = settings.staticRootUrl || window.DEFAULT_STATIC_ROOT_URL || "/";
        api.container = document.createElement("main");
        api.container.setAttribute("id", "content");
        api.container.appendChild(document.createElement("canvas"));
        api.eventDispatcher = new EventDispatcher(this);
        api.settings = settings;
        api.scene = new Scene();
        api.models = new Models(api.scene);
        api.plugins = new ApiContainer();
        api.camera = new CameraSubject(this._api);
        api.picker = new Picker(api.camera, api.models, api.container, api.settings);
        api.renderingManager = new RenderingManager(api);
        api.htmlElementPositioner = new HtmlElementPositioner(api);
        api.inputHandler = new InputHandler(api.picker, api.container);
        api.cursor = new Cursor3D(api);
        this.selection = new Selection();
        this.selection.startSelectionEventEmitter(api.eventDispatcher);
        api.selection = this.selection;
        api.toolManager = new ToolManager(api);
        api.models.worldBoundingBox.subscribe(() => api.renderingManager.redraw());
        api.models.worldBoundingBox.subscribe(aabb => api.picker.setWorldBoundingBox(aabb));
        api.icons = new PointIconManager(api);
        api.analytics = new Analytics(api.settings);
    }
    initApiForJsdom() {
        const api = {};
        this._api = api;
        api.registry = new Registry();
    }
    firstUpdated() {
        this.shadowRoot.appendChild(this._api.container);
        this._api.renderingManager.start();
        this._resolveReady(true);
    }
    connectedCallback() {
        super.connectedCallback();
        this._api.renderingManager.enabled = true;
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this._api.renderingManager.enabled = false;
    }
    set activeTool(tool) {
        this._api.toolManager.activeTool = tool;
    }
    get activeTool() {
        return this._api.toolManager.activeTool;
    }
    get tools() {
        return this._api.toolManager.tools;
    }
    get icons() {
        return this._api.icons;
    }
    get plugins() {
        return this._api.plugins;
    }
    getCamera() {
        const direction = this._api.camera.getWorldDirection(new Vector3());
        const position = this._api.camera.getWorldPosition(new Vector3());
        return {
            position: position,
            quaternion: this._api.camera.getWorldQuaternion(new Quaternion()),
            // TODO: remove deprecated lookAt
            lookAt: { x: position.x + direction.x, y: position.y + direction.y, z: position.z + direction.z },
            projectionType: this._api.camera.getProjectionType(),
            fieldOfView: this._api.camera.widestFov,
            orthoSize: this._api.camera.orthoSize
        };
    }
    async setCamera(camera) {
        await this._api.camera.setProjectionType(camera.projectionType);
        if (camera.fieldOfView)
            this._api.camera.widestFov = camera.fieldOfView;
        if (camera.orthoSize)
            this._api.camera.orthoSize = camera.orthoSize;
        const position = camera.position ? new Vector3(camera.position.x, camera.position.y, camera.position.z) : this._api.camera.position;
        let quaternion = camera.quaternion ? new Quaternion(camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w) : this._api.camera.quaternion;
        if (camera.lookAt) {
            const lookAt = new Vector3(camera.lookAt.x, camera.lookAt.y, camera.lookAt.z);
            quaternion = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(lookAt, position, this._api.camera.up));
        }
        await this._api.camera.animate(position, quaternion, this._api.settings.animationTime);
    }
    async fitToView(fit) {
        if (fit && fit.modelIds && fit.modelIds.length > 0) {
            const models = fit.modelIds.map(modelId => {
                for (const model of this._api.models.getIterable()) {
                    if (model.name === modelId)
                        return model;
                }
                throw new Error(`No model found named ${modelId}`);
            });
            if (!fit.entityIds) {
                const box = models.reduce((b, model) => b.union(model.boundingBox.value), new Box3());
                await this._api.camera.fitToView(box, this._api.settings.animationTime, fit.viewPreset);
            }
            else {
                if (models.length !== 1)
                    throw new Error("Only one model can be used when passings Objectids");
                const box = await models[0].getBoundingBox(fit.entityIds);
                await this._api.camera.fitToView(box, this._api.settings.animationTime, fit.viewPreset);
            }
        }
        else {
            await this._api.camera.fitToView(this._api.models.worldBoundingBox.value, this._api.settings.animationTime, fit && fit.viewPreset ? fit.viewPreset : undefined);
        }
    }
    async getBoundingBox(modelId, entityIds) {
        let model;
        for (const m of this._api.models.getIterable())
            if (m.name === modelId)
                model = m;
        if (!model)
            throw new Error(`Model ${modelId} not found`);
        return await model.getBoundingBox(entityIds);
    }
    async screenshot() {
        return this._api.renderingManager.screenshot();
    }
    get vr() {
        return this._api.renderingManager.vr;
    }
}
if (window.customElements)
    window.customElements.define("webgl-viewer", WebglViewer);
//# sourceMappingURL=WebglViewer.js.map