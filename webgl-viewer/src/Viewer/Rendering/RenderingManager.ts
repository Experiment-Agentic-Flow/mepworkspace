import {
    Box3,
    Camera,
    Frustum,
    OrthographicCamera,
    PerspectiveCamera,
    Vector3,
    WebGLRenderer,
    WebGLRendererParameters,
    Uniform,
    Vector2,
    Mesh, Points, Line, Material
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer";
import { Api } from "../Api";
import { CameraSubject } from "../CameraSubject";
import { VRManager } from "./VRManager";
import { DepthPeelingRenderPass } from "./DepthPeelingRenderPass";
import isMobile from "ismobilejs";
import { BackgroundManager } from "./BackgroundManager";
import { SelectionEffectPass } from "./SelectionEffectPass";

export interface GlobalMaterialUniforms {
    viewSize: Uniform;
    pixelRatio: Uniform;
    globalOpacity: Uniform;
    globalTransparent?: boolean;
    depthPeelingEnabled: Uniform;
    peelingDepthTexture: Uniform;
    depthPrecisionFix: Uniform;
}

export class RenderingManager {
    composer: EffectComposer;
    renderer: WebGLRenderer;
    private needsRedraw: boolean;
    enabled: boolean;
    private onRenderListeners: Array<() => void> = [];
    private animationFrameListeners: Array<(timestamp: number) => void> = [];
    vr: VRManager;
    private _isMobile: boolean;
    private backgroundManager: BackgroundManager;

    uniforms: GlobalMaterialUniforms = {
        viewSize: new Uniform(new Vector2(this.width, this.height)),
        pixelRatio: new Uniform(window.devicePixelRatio),
        globalOpacity: new Uniform(1),
        depthPeelingEnabled: new Uniform(Number(false)),
        peelingDepthTexture: new Uniform(null),
        depthPrecisionFix: new Uniform(0)
    };

    private readonly _camera: CameraSubject;
    private _renderPass: DepthPeelingRenderPass;
    private readonly _farPlaneDefault: number;
    private _nearPlaneMin: number = 0.05;
    private _boundingBox: Box3;

    constructor(private _api: Api) {
        this.needsRedraw = true;
        this._farPlaneDefault = 10000;
        this._camera = _api.camera;
        const antialias =
            this._api.settings.antialias === undefined
                ? window.devicePixelRatio <= 1 && !this.isMobile()
                : this._api.settings.antialias;
        this._api.settings.antialiasSubject.subscribe(() => { if (this.composer) throw new Error("Unable to change antialiasing at runtime"); });

        const canvas = this._api.container.children[0] as HTMLCanvasElement;
        const contextAttributes = { antialias: antialias, stencil: false, alpha: false, powerPreference: "high-performance", xrCompatible: true } as WebGLContextAttributes;
        let context: WebGLRenderingContext;
        if (_api.settings.useWebgl2)
            context = canvas.getContext("webgl2", contextAttributes) as WebGLRenderingContext;
        if (!context)
            context = canvas.getContext("webgl", contextAttributes) as WebGLRenderingContext;

        const params = { canvas: canvas, context: context } as WebGLRendererParameters;
        this.composer = this.initializeRenderer(params);
        window.addEventListener("focus", () => this.updateCanvasSize(true), false);

        this._api.camera.subscribe(() => {
            if (this._boundingBox && !this._boundingBox.isEmpty())
                this.fitNearAndFarPlanes(this._api.camera.frustum, this._api.camera.value, this._boundingBox);
            this.redraw();
        });
        this._api.models.worldBoundingBox.subscribe((aabb: Box3) => {
            if (!aabb.isEmpty()) {
                this._boundingBox = aabb;
                this.fitNearAndFarPlanes(this._api.camera.frustum, this._api.camera.value, this._boundingBox);
                this.redraw();
            }
        });
        this._api.settings.logarithmicDepthBufferSubject.subscribe(value => {
            this.logarithmicDepthBuffer = value;
            this._api.camera.next(this._api.camera.value);
        });

    }

    isMobile(): boolean {
        if (this._isMobile === undefined) this._isMobile = isMobile().any;
        return this._isMobile;
    }

    isWebgl2(): boolean {
        return this.renderer.capabilities.isWebGL2;
    }

    isFragDepthAvailable(): boolean {
        return this.isWebgl2() || !!this.renderer.extensions.get("EXT_frag_depth");
    }

    isDepthTextureAvailable(): boolean {
        return this.isWebgl2() || !!this.renderer.extensions.get("WEBGL_depth_texture");
    }

    isHalfFloatTextureTypeAvailable(): boolean {
        return this.isWebgl2() || !!this.renderer.extensions.get("OES_texture_half_float");
    }

    get globalOpacity(): number {
        return this._renderPass.globalOpacity;
    }

    set globalOpacity(value: number) {
        this._renderPass.globalOpacity = value;
        this.redraw();
    }

    redraw(): void {
        this.needsRedraw = true;
    }

    addOnRenderListener(listener: () => void): void {
        this.onRenderListeners.push(listener);
    }

    removeOnRenderListener(listener: () => void): void {
        this.onRenderListeners.splice(this.onRenderListeners.indexOf(listener), 1);
    }

    addAnimationFrameListener(listener: (timestamp: number) => void): void {
        this.animationFrameListeners.push(listener);
    }

    removeAnimationFrameListener(listener: (timestamp: number) => void): void {
        this.animationFrameListeners.splice(this.animationFrameListeners.indexOf(listener), 1);
    }

    start(): void {
        this.renderer.setAnimationLoop((t: number) => this._render(t));
    }

    private _render(timestamp: number): void {
        if (!this.vr.enabled)
            this.updateCanvasSize();

        if (this.needsRedraw && this.enabled) {
            this.needsRedraw = false;

            this.onRenderListeners.forEach(l => l());
            this.composer.render();
        }
        this.animationFrameListeners.forEach(l => l(timestamp));
    }

    async screenshot(): Promise<Blob> {
        this.composer.render();
        return await new Promise((resolve: BlobCallback) => {
            this.renderer.domElement.toBlob(resolve);
        });
    }

    private updateCanvasSize(force: boolean = false): void {
        const canvas = this.renderer.domElement;

        if (canvas.height !== Math.floor(canvas.clientHeight * window.devicePixelRatio) ||
            canvas.width !== Math.floor(canvas.clientWidth * window.devicePixelRatio) ||
            force
        ) {
            this.renderer.setPixelRatio(window.devicePixelRatio);
            if (this.composer) this.composer.setPixelRatio(window.devicePixelRatio);
            this.uniforms.pixelRatio.value = window.devicePixelRatio;
            this.uniforms.viewSize.value.x = this.width;
            this.uniforms.viewSize.value.y = this.height;

            const aspect = canvas.clientWidth / canvas.clientHeight;
            if (this._camera.value instanceof PerspectiveCamera) {
                const fov = this._camera.widestFov;
                this._camera.value.aspect = aspect;
                this._camera.widestFov = fov; // restore fov, as it might depend on aspect
            }
            else if (this._camera.value instanceof OrthographicCamera) {
                this._camera.value.left = -this._camera.value.top * aspect;
                this._camera.value.right = this._camera.value.top * aspect;
            }

            if (canvas.clientWidth > 0 && canvas.clientHeight > 0) {
                this.composer.setSize(canvas.clientWidth, canvas.clientHeight);
                this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
            }
            this._camera.updateProjectionMatrix();

            this.redraw();
        }
    }

    initializeRenderer(params: WebGLRendererParameters): EffectComposer {
        this.enabled = false;
        this.renderer = new WebGLRenderer(params);
        const gl = this.renderer.getContext();
        // tslint:disable-next-line:no-console
        console.log(`Rendering: ${gl.getParameter(gl.VERSION)}, ${gl.getParameter(gl.SHADING_LANGUAGE_VERSION)}, ${gl.getParameter(gl.VENDOR)}, ${gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)}`);

        this.vr = new VRManager(this._api);
        this.updateCanvasSize(true);
        this.enabled = true;
        const composer = new EffectComposer(this.renderer);
        this._renderPass = new DepthPeelingRenderPass(this, this._api.settings, this._api.scene, this._camera.value);
        this.backgroundManager = new BackgroundManager(this, this._api, this._renderPass);

        this._camera.subscribe(c => this._renderPass.camera = c);
        composer.addPass(this._renderPass);
        this._api.selectionEffectPass = new SelectionEffectPass(this._api.camera); // { color: this._api.settings.selectionColor }
        composer.addPass(this._api.selectionEffectPass);
        return composer;
    }

    traverseMaterials(callback: (o: Mesh | Points | Line, m: Material) => void): void {
        this._api.scene.traverse(o => {
            const obj = o as Mesh | Points | Line;
            if (obj.material) {
                if (Array.isArray(obj.material) && obj.material[0]) callback(obj, obj.material[0]);
                else callback(obj, obj.material as Material);
            }
        });
    }

    set logarithmicDepthBuffer(value: boolean) {
        // Workaround for threejs faking logarithmicDepthBuffer capability
        value = value && this.isFragDepthAvailable();
        const oldValue = this.logarithmicDepthBuffer;
        this.renderer.capabilities.logarithmicDepthBuffer = value;
        if (value !== oldValue)
            this.traverseMaterials((o, m) => m.needsUpdate = true);
        this._nearPlaneMin = this.logarithmicDepthBuffer ? 0.002 : 0.05;
    }

    get logarithmicDepthBuffer(): boolean {
        return this.renderer.capabilities.logarithmicDepthBuffer;
    }

    get width(): number {
        return this._api.container.clientWidth * window.devicePixelRatio;
    }

    get height(): number {
        return this._api.container.clientHeight * window.devicePixelRatio;
    }

    private fitNearAndFarPlanes = (() => {
        const point = new Vector3();
        return (frustum: Frustum, camera: Camera, aabb: Box3) => {
            const cam = camera as PerspectiveCamera | OrthographicCamera;

            const farNormal = frustum.planes[4].normal;
            point.set(
                farNormal.x <= 0.0 ? aabb.max.x : aabb.min.x,
                farNormal.y <= 0.0 ? aabb.max.y : aabb.min.y,
                farNormal.z <= 0.0 ? aabb.max.z : aabb.min.z
            );
            const far = frustum.planes[4].distanceToPoint(point);
            cam.far = cam.far - far > 0 ? (cam.far - far) * 1.05 : this._farPlaneDefault;

            const nearNormal = frustum.planes[5].normal;
            point.set(
                nearNormal.x <= 0.0 ? aabb.max.x : aabb.min.x,
                nearNormal.y <= 0.0 ? aabb.max.y : aabb.min.y,
                nearNormal.z <= 0.0 ? aabb.max.z : aabb.min.z
            );

            const near = frustum.planes[5].distanceToPoint(point);
            cam.near = Math.max((near + cam.near) * 0.95, this._nearPlaneMin);
            cam.updateProjectionMatrix();
        };
    })();
}
