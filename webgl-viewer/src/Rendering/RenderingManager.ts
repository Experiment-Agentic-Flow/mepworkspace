import {
    Box3,
    DataTexture,
    Material,
    Plane,
    PMREMGenerator,
    Uniform,
    Vector2,
    WebGLRendererParameters,
    ACESFilmicToneMapping, sRGBEncoding, LinearEncoding, NoToneMapping
} from "three";
import {Api} from "../Api";
import {WVCamera} from "./WVCamera";
import {XRManager} from "./XRManager";
import isMobile from "ismobilejs";
import {GeometryObject3D} from "../Model";
import {WebGLRenderer} from "./WebGLRenderer";
import {iterate} from "../Helpers/common-utils";
import {PassComposer} from "./PassComposer";
import {ImageMimeType} from "../common";
import {RGBELoader} from "three/examples/jsm/loaders/RGBELoader";
import {EXRLoader} from "three/examples/jsm/loaders/EXRLoader";
// @ts-ignore
import WebGPURenderer from "./WebGPURenderer.js";

export interface GlobalMaterialUniforms {
    viewSize: Uniform;
    pixelRatio: Uniform;
    globalOpacity: Uniform;
    globalTransparent?: boolean;
    depthPeelingEnabled: Uniform;
    peelingDepthTexture: Uniform;
    depthPrecisionFix: Uniform;
    envMap: Uniform;
}

export class RenderingManager {
    enabled: boolean;
    composer: PassComposer;
    renderer: WebGLRenderer;
    private renderRequested: boolean;
    private renderMainRequested: boolean;
    private beforeRenderListeners: Array<() => void> = [];
    private afterRenderListeners: Array<() => void> = [];
    private animationFrameListeners: Array<(timestamp: number) => void> = [];
    xr: XRManager;
    private _isMobile: boolean;
    private driverRendererString: string;
    private lastRenderTime: number;
    clippingPlanes: Plane[] = [];
    private lastContainerRect: DOMRect;
    private lastPixelRatio: number;

    uniforms: GlobalMaterialUniforms;

    get fullRender(): boolean {
        // rendering fully on render request idle (progressive rendering)
        return !this.renderRequested && !this._api.settingsDispatcher.settings.continuousRendering;
    }

    private readonly _camera: WVCamera;
    private _boundingBox: Box3;

    constructor(private _api: Api) {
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
        this._api.models.worldBoundingBox.subscribe((aabb: Box3) => {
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

    private updateEnvMapToneMapping(): void {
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

    private updateEnvMap(): void {
        this.updateEnvMapToneMapping();
        if (!this._api.settingsDispatcher.settings.environmentMapUrl) return;

        const loader = this._api.settingsDispatcher.settings.environmentMapUrl.toLowerCase().endsWith(".exr") ? new EXRLoader() : new RGBELoader();
        loader.load(this._api.settingsDispatcher.settings.environmentMapUrl, (hdrEquirect: DataTexture) => {
                const pmremGenerator = new PMREMGenerator(this.renderer);
                pmremGenerator.compileEquirectangularShader();
                this.uniforms.envMap.value = pmremGenerator.fromEquirectangular(hdrEquirect).texture;
                hdrEquirect.dispose();
                pmremGenerator.dispose();
                this.redraw();
            });
    }

    isMobile(): boolean {
        if (this._isMobile === undefined) this._isMobile = isMobile(navigator).any;
        return this._isMobile;
    }

    isWebgl2(): boolean {
        return this.renderer.capabilities && this.renderer.capabilities.isWebGL2;
    }

    isFragDepthAvailable(): boolean {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("EXT_frag_depth"));
    }

    isDepthTextureAvailable(): boolean {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("WEBGL_depth_texture"));
    }

    isHalfFloatTextureTypeAvailable(): boolean {
        return this.isWebgl2() || !!(this.renderer.extensions && this.renderer.extensions.get("OES_texture_half_float"));
    }

    isWebgpu(): boolean {
        return this.renderer instanceof WebGPURenderer;
    }

    redraw(renderMain: boolean = true): void {
        this.renderRequested = true;
        this.renderMainRequested = renderMain;
    }

    addBeforeRenderListener(listener: () => void): void {
        this.beforeRenderListeners.push(listener);
    }

    addAfterRenderListener(listener: () => void): void {
        this.afterRenderListeners.push(listener);
    }

    private removeListener(listeners: any[], listener: any): void {
        const index = listeners.indexOf(listener);
        if (index !== -1) listeners.splice(index, 1);
    }

    removeBeforeRenderListener(listener: () => void): void {
        this.removeListener(this.beforeRenderListeners, listener);
    }

    removeAfterRenderListener(listener: () => void): void {
        this.removeListener(this.afterRenderListeners, listener);
    }

    addAnimationFrameListener(listener: (timestamp: number) => void): void {
        this.animationFrameListeners.push(listener);
    }

    removeAnimationFrameListener(listener: (timestamp: number) => void): void {
        this.removeListener(this.animationFrameListeners, listener);
    }

    start(): void {
        if (this.renderer.setAnimationLoop) {
            this.renderer.setAnimationLoop((t: number) => this.animationLoop(t));
        } else {
            const animate = (t: number) => {
                requestAnimationFrame(animate);
                this.animationLoop(t);
            };
            requestAnimationFrame(animate);
        }
    }

    private animationLoop(timestamp: number): void {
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

    private render(renderMain: boolean): void {
        this.beforeRenderListeners.forEach(l => l());
        this.composer.render(renderMain);
        this.afterRenderListeners.forEach(l => l());
    }

    async screenshot(size?: Vector2, type?: ImageMimeType, quality?: number): Promise<Blob> {
        if (size) {
            // first change canvas aspect ratio, but keep the original resolution to avoid small resolution rendering artifacts
            const width = this.width > this.height ? this.width : this.height / size.y * size.x;
            const height = this.width > this.height ? this.width / size.x * size.y : this.height;
            this.setCanvasSize(width, height, devicePixelRatio);
        }
        this.composer.render();
        return await new Promise((resolve: BlobCallback) => {
            if (size) {
                // resize image to requested size (aspect ratio is already correct)
                const canvas2d = document.createElement("canvas") as HTMLCanvasElement;
                canvas2d.width = size.x;
                canvas2d.height = size.y;
                const ctx = canvas2d.getContext("2d") as CanvasRenderingContext2D;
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

    private updateCanvasSize(): void {
        if (!this.enabled || this.xr.isStarted) return;
        
        const rect = this._api.container.getBoundingClientRect();
        if (!this.lastContainerRect || rect.width !== this.lastContainerRect.width || rect.height !== this.lastContainerRect.height || devicePixelRatio !== this.lastPixelRatio) {
            this.lastContainerRect = rect;
            this.lastPixelRatio = devicePixelRatio;
            this.setCanvasSize(this.width, this.height, devicePixelRatio);
            this._camera.callListeners();
        }
    }

    private setCanvasSize(width: number, height: number, pixelRatio: number): void {
        this.renderer.setPixelRatio(pixelRatio);
        this.uniforms.pixelRatio.value = pixelRatio;
        this.uniforms.viewSize.value.x = width;
        this.uniforms.viewSize.value.y = height;

        this._camera.aspect = width / height;
        this.composer.setSize(width, height);
        this.renderer.setSize(Math.trunc(width / pixelRatio), Math.trunc(height / pixelRatio), false);
        this._camera.updateProjectionMatrix();
    }

    initializeRenderer(): PassComposer {
        this.enabled = false;

        const canvas = this._api.container.children[0] as HTMLCanvasElement;

        if (this._api.settingsDispatcher.settings.useWebgpu) {
            this.renderer = new WebGPURenderer({canvas: canvas}) as any as WebGLRenderer;
        }
        else {
            const contextAttributes = {
                stencil: false,
                alpha: false,
                powerPreference: "high-performance",
                antialias: this._api.settingsDispatcher.settings.xrCompatible, // force MSAA for xr devices only, FXAA will be used for others
                xrCompatible: this._api.settingsDispatcher.settings.xrCompatible
            } as WebGLContextAttributes;
            let context: WebGLRenderingContext;
            if (this._api.settingsDispatcher.settings.useWebgl2)
                context = canvas.getContext("webgl2", contextAttributes) as WebGLRenderingContext;
            if (!context)
                context = canvas.getContext("webgl", contextAttributes) as WebGLRenderingContext;
            if (!context)
                throw new Error("Browser does not support WebGL");

            const params = {canvas: canvas, context: context} as WebGLRendererParameters;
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

    async initWebgpu(): Promise<void> {
        await (this.renderer as any as WebGPURenderer).init();
        this.enabled = true;
    }

    traverseMaterials(callback: (o: GeometryObject3D, m: Material) => void): void {
        this._api.scene.traverse(o => {
            const obj = o as GeometryObject3D;
            if (obj.material)
                iterate(obj.material, m => callback(obj, m));
        });
    }

    private get viewportScale(): number {
        // @ts-ignore
        return window.visualViewport ? window.visualViewport.scale : 1;
    }

    get width(): number {
        return Math.trunc(this._api.container.clientWidth * devicePixelRatio * this.viewportScale);
    }

    get height(): number {
        return Math.trunc(this._api.container.clientHeight * devicePixelRatio * this.viewportScale);
    }

    get clientWidth(): number {
        return Math.trunc(this._api.container.clientWidth * this.viewportScale);
    }

    get clientHeight(): number {
        return Math.trunc(this._api.container.clientHeight * this.viewportScale);
    }
}
