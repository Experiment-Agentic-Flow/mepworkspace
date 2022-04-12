import { PMREMGenerator, Uniform, Vector2, ACESFilmicToneMapping, sRGBEncoding, LinearEncoding, NoToneMapping } from "three";
import { XRManager } from "./XRManager";
import isMobile from "ismobilejs";
import { WebGLRenderer } from "./WebGLRenderer";
import { iterate } from "../Helpers/common-utils";
import { PassComposer } from "./PassComposer";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader";
// @ts-ignore
import WebGPURenderer from "./WebGPURenderer.js";
export class RenderingManager {
    constructor(_api) {
        this._api = _api;
        this.beforeRenderListeners = [];
        this.afterRenderListeners = [];
        this.animationFrameListeners = [];
        this.clippingPlanes = [];
        this.uniforms = {
            viewSize: new Uniform(new Vector2(this.width, this.height)),
            pixelRatio: new Uniform(devicePixelRatio),
            globalOpacity: new Uniform(1),
            depthPeelingEnabled: new Uniform(Number(false)),
            peelingDepthTexture: new Uniform(null),
            depthPrecisionFix: new Uniform(0),
            envMap: new Uniform(null)
        };
        this.renderRequested = true;
        this.renderMainRequested = true;
        this._camera = _api.camera;
        this.composer = this.initializeRenderer();
        this._api.camera.subscribe(() => {
            if (this._boundingBox && !this._boundingBox.isEmpty() && !this.xr.isStarted)
                this._camera.fitNearAndFarPlanes(this._boundingBox);
            this.redraw();
        });
        this._api.models.worldBoundingBox.subscribe((aabb) => {
            if (!aabb.isEmpty() && !this.xr.isStarted) {
                this._boundingBox = aabb;
                this._camera.fitNearAndFarPlanes(this._boundingBox);
                this.redraw();
            }
        });
        this._api.settingsDispatcher.subscribe("darkModeMaterials", () => this.redraw());
        this._api.settingsDispatcher.subscribe("renderEdges", () => this.redraw());
        this._api.settingsDispatcher.subscribe("ssao", () => this.redraw());
        this._api.settingsDispatcher.subscribe("vertexInterpolationMaterials", () => this.redraw());
        this._api.settingsDispatcher.subscribe("globalOpacity", () => this.redraw());
        this._api.settingsDispatcher.subscribe("environmentMapUrl", () => this.updateEnvMap());
        this._api.settingsDispatcher.subscribe("environmentMapToneMapping", () => this.updateEnvMapToneMapping());
        this._api.settingsDispatcher.subscribe("environmentMapExposure", () => this.updateEnvMapToneMapping());
        this._api.settingsDispatcher.subscribe("environmentMapEncoding", () => this.updateEnvMapToneMapping());
        this.updateEnvMap();
    }
    get fullRender() {
        // rendering fully on render request idle (progressive rendering)
        return !this.renderRequested && !this._api.settingsDispatcher.settings.continuousRendering;
    }
    updateEnvMapToneMapping() {
        if (!this._api.settingsDispatcher.settings.environmentMapUrl) {
            this.renderer.toneMapping = NoToneMapping;
            this.renderer.outputEncoding = LinearEncoding;
            return;
        }
        // if enmap is enabled, force tone mapping and encoding for all materials
        const toneMapping = this._api.settingsDispatcher.settings.environmentMapToneMapping !== undefined ? this._api.settingsDispatcher.settings.environmentMapToneMapping : ACESFilmicToneMapping;
        if (toneMapping !== this.renderer.toneMapping)
            this.traverseMaterials((o, m) => m.needsUpdate = true);
        this.renderer.toneMapping = toneMapping;
        this.renderer.outputEncoding = this._api.settingsDispatcher.settings.environmentMapEncoding !== undefined ? this._api.settingsDispatcher.settings.environmentMapEncoding : sRGBEncoding;
        this.renderer.toneMappingExposure = this._api.settingsDispatcher.settings.environmentMapExposure !== undefined ? this._api.settingsDispatcher.settings.environmentMapExposure : 1;
        this.redraw();
    }
    updateEnvMap() {
        this.updateEnvMapToneMapping();
        if (!this._api.settingsDispatcher.settings.environmentMapUrl)
            return;
        const loader = this._api.settingsDispatcher.settings.environmentMapUrl.toLowerCase().endsWith(".exr") ? new EXRLoader() : new RGBELoader();
        loader.load(this._api.settingsDispatcher.settings.environmentMapUrl, (hdrEquirect) => {
            const pmremGenerator = new PMREMGenerator(this.renderer);
            pmremGenerator.compileEquirectangularShader();
            this.uniforms.envMap.value = pmremGenerator.fromEquirectangular(hdrEquirect).texture;
            hdrEquirect.dispose();
            pmremGenerator.dispose();
            this.redraw();
        });
    }
    isMobile() {
        if (this._isMobile === undefined)
            this._isMobile = isMobile(navigator).any;
        return this._isMobile;
    }
    isWebgl2() {
        return this.renderer.capabilities && this.renderer.capabilities.isWebGL2;
    }
    isFragDepthAvailable() {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("EXT_frag_depth"));
    }
    isDepthTextureAvailable() {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("WEBGL_depth_texture"));
    }
    isHalfFloatTextureTypeAvailable() {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("OES_texture_half_float"));
    }
    isWebgpu() {
        return this.renderer instanceof WebGPURenderer;
    }
    redraw(renderMain = true) {
        this.renderRequested = true;
        this.renderMainRequested = renderMain;
    }
    addBeforeRenderListener(listener) {
        this.beforeRenderListeners.push(listener);
    }
    addAfterRenderListener(listener) {
        this.afterRenderListeners.push(listener);
    }
    removeListener(listeners, listener) {
        const index = listeners.indexOf(listener);
        if (index !== -1)
            listeners.splice(index, 1);
    }
    removeBeforeRenderListener(listener) {
        this.removeListener(this.beforeRenderListeners, listener);
    }
    removeAfterRenderListener(listener) {
        this.removeListener(this.afterRenderListeners, listener);
    }
    addAnimationFrameListener(listener) {
        this.animationFrameListeners.push(listener);
    }
    removeAnimationFrameListener(listener) {
        this.removeListener(this.animationFrameListeners, listener);
    }
    start() {
        if (this.renderer.setAnimationLoop) {
            this.renderer.setAnimationLoop((t) => this.animationLoop(t));
        }
        else {
            const animate = (t) => {
                requestAnimationFrame(animate);
                this.animationLoop(t);
            };
            requestAnimationFrame(animate);
        }
    }
    animationLoop(timestamp) {
        this.updateCanvasSize();
        if (this.enabled) {
            if (this.renderRequested || !!this._api.settingsDispatcher.settings.continuousRendering) {
                this.render(this.renderMainRequested || !!this._api.settingsDispatcher.settings.continuousRendering);
                this.lastRenderTime = timestamp;
                this.renderRequested = false;
                this.renderMainRequested = false;
            }
            // full render on render request idle (progressive rendering)
            else if (this.lastRenderTime && timestamp - this.lastRenderTime > 100) {
                this.render(true);
                this.lastRenderTime = undefined;
            }
        }
        this.animationFrameListeners.forEach(l => l(timestamp));
    }
    render(renderMain) {
        this.beforeRenderListeners.forEach(l => l());
        this.composer.render(renderMain);
        this.afterRenderListeners.forEach(l => l());
    }
    async screenshot(size, type, quality) {
        if (size) {
            // first change canvas aspect ratio, but keep the original resolution to avoid small resolution rendering artifacts
            const width = this.width > this.height ? this.width : this.height / size.y * size.x;
            const height = this.width > this.height ? this.width / size.x * size.y : this.height;
            this.setCanvasSize(width, height, devicePixelRatio);
        }
        this.composer.render();
        return await new Promise((resolve) => {
            if (size) {
                // resize image to requested size (aspect ratio is already correct)
                const canvas2d = document.createElement("canvas");
                canvas2d.width = size.x;
                canvas2d.height = size.y;
                const ctx = canvas2d.getContext("2d");
                ctx.drawImage(this.renderer.domElement, 0, 0, size.x, size.y);
                canvas2d.toBlob(resolve, type, quality);
                this.setCanvasSize(this.width, this.height, devicePixelRatio);
                this.composer.render();
            }
            else {
                this.renderer.domElement.toBlob(resolve, type, quality);
            }
        });
    }
    updateCanvasSize() {
        if (!this.enabled || this.xr.isStarted)
            return;
        const rect = this._api.container.getBoundingClientRect();
        if (!this.lastContainerRect || rect.width !== this.lastContainerRect.width || rect.height !== this.lastContainerRect.height || devicePixelRatio !== this.lastPixelRatio) {
            this.lastContainerRect = rect;
            this.lastPixelRatio = devicePixelRatio;
            this.setCanvasSize(this.width, this.height, devicePixelRatio);
            this._camera.callListeners();
        }
    }
    setCanvasSize(width, height, pixelRatio) {
        this.renderer.setPixelRatio(pixelRatio);
        this.uniforms.pixelRatio.value = pixelRatio;
        this.uniforms.viewSize.value.x = width;
        this.uniforms.viewSize.value.y = height;
        this._camera.aspect = width / height;
        this.composer.setSize(width, height);
        this.renderer.setSize(Math.trunc(width / pixelRatio), Math.trunc(height / pixelRatio), false);
        this._camera.updateProjectionMatrix();
    }
    initializeRenderer() {
        this.enabled = false;
        const canvas = this._api.container.children[0];
        if (this._api.settingsDispatcher.settings.useWebgpu) {
            this.renderer = new WebGPURenderer({ canvas: canvas });
        }
        else {
            const contextAttributes = {
                stencil: false,
                alpha: false,
                powerPreference: "high-performance",
                antialias: this._api.settingsDispatcher.settings.xrCompatible,
                xrCompatible: this._api.settingsDispatcher.settings.xrCompatible
            };
            let context;
            if (this._api.settingsDispatcher.settings.useWebgl2)
                context = canvas.getContext("webgl2", contextAttributes);
            if (!context)
                context = canvas.getContext("webgl", contextAttributes);
            if (!context)
                throw new Error("Browser does not support WebGL");
            const params = { canvas: canvas, context: context };
            this.renderer = new WebGLRenderer(params);
            const gl = this.renderer.getContext();
            this.driverRendererString = gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL);
            // tslint:disable-next-line:no-console
            console.log(`Rendering: ${gl.getParameter(gl.VERSION)}, ${gl.getParameter(gl.SHADING_LANGUAGE_VERSION)}, ${gl.getParameter(gl.VENDOR)}, ${this.driverRendererString}`);
            this.enabled = true;
        }
        this.xr = new XRManager(this._api);
        return new PassComposer(this._api, this);
    }
    async initWebgpu() {
        await this.renderer.init();
        this.enabled = true;
    }
    traverseMaterials(callback) {
        this._api.scene.traverse(o => {
            const obj = o;
            if (obj.material)
                iterate(obj.material, m => callback(obj, m));
        });
    }
    get viewportScale() {
        // @ts-ignore
        return window.visualViewport ? window.visualViewport.scale : 1;
    }
    get width() {
        return Math.trunc(this._api.container.clientWidth * devicePixelRatio * this.viewportScale);
    }
    get height() {
        return Math.trunc(this._api.container.clientHeight * devicePixelRatio * this.viewportScale);
    }
    get clientWidth() {
        return Math.trunc(this._api.container.clientWidth * this.viewportScale);
    }
    get clientHeight() {
        return Math.trunc(this._api.container.clientHeight * this.viewportScale);
    }
}
//# sourceMappingURL=RenderingManager.js.map