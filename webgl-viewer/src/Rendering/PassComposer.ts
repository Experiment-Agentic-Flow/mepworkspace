import {WVBackground} from "./WVBackground";
import {EdgesAndSsaoRenderPass} from "./EdgesAndSsaoRenderPass";
import {DepthPeelingRenderPass} from "./DepthPeelingRenderPass";
import {SelectionEffectPass} from "./SelectionEffectPass";
import {FXAAPass} from "./FXAAPass";
import {Api} from "../Api";
import {DepthTexture, FloatType, LinearFilter, RGBAFormat, UnsignedIntType, WebGLRenderTarget} from "three";
import {Pass} from "three/examples/jsm/postprocessing/Pass";
import {RenderingManager} from "./RenderingManager";
import {ShaderPass} from "three/examples/jsm/postprocessing/ShaderPass";
import {CopyShader} from "three/examples/jsm/shaders/CopyShader";
import {DebugRenderPass} from "./DebugRenderPass";

export class PassComposer {
    private depthPeelingRenderPass: DepthPeelingRenderPass;
    private edgesAndSsaoRenderPass: EdgesAndSsaoRenderPass;
    private selectionEffectPass: SelectionEffectPass;
    private debugPass: DebugRenderPass;
    private fxaaPass: FXAAPass;
    private copyPass: ShaderPass;
    private antialias: boolean;

    private beforeSelectionPasses: Pass[] = [];
    private afterSelectionPasses: Pass[] = [];
    private beforeAntialiasingPasses: Pass[] = [];
    private afterAntialiasingPasses: Pass[] = [];

    renderTarget: WebGLRenderTarget;
    mainPassRenderTarget: WebGLRenderTarget;

    constructor(private api: Api, private renderingManager: RenderingManager) {
        this.updateAntialias();
        api.settingsDispatcher.subscribe("antialias", () => this.updateAntialias());
        this.renderTarget = new WebGLRenderTarget(renderingManager.width, renderingManager.height, {
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            format: RGBAFormat,
            stencilBuffer: false,
            depthTexture: new DepthTexture(undefined, undefined, renderingManager.isWebgl2() ? FloatType : UnsignedIntType),
        });

        const background = new WVBackground(renderingManager, api.settingsDispatcher, api.camera);
        this.edgesAndSsaoRenderPass = new EdgesAndSsaoRenderPass(api, renderingManager);
        this.depthPeelingRenderPass = new DepthPeelingRenderPass(renderingManager, api.settingsDispatcher, api.scene, api.camera, background, this.edgesAndSsaoRenderPass);
        this.debugPass = new DebugRenderPass(api);
        this.selectionEffectPass = new SelectionEffectPass(api.camera, api.settingsDispatcher.settings.selectionColor);
        this.api.selectionEffectPass = this.selectionEffectPass;
        this.fxaaPass = new FXAAPass(); // Note: MSAA is force enabled in VR mode, enabling both FXAA and MSAA at the same time is a bad idea
        this.copyPass = new ShaderPass(CopyShader);
    }

    private updateAntialias(): void {
        this.antialias = this.api.settingsDispatcher.settings.antialias === undefined
            ? devicePixelRatio <= 1 && !this.renderingManager.isMobile()
            : this.api.settingsDispatcher.settings.antialias;
    }

    render(renderMain: boolean = true): void {
        const renderer = this.renderingManager.renderer;

        if (this.api.renderingManager.isWebgpu()) {
            // TODO: simple render with WebGPU, nothing else is supported yet
            renderer.render(this.api.scene, this.api.camera);
            return;
        }

        renderer.autoClear = false;
        renderer.autoClearColor = false;
        renderer.autoClearDepth = false;

        if (!this.api.renderingManager.xr.isStarted) {
            if (renderMain) this.depthPeelingRenderPass.render(renderer, this.mainPassRenderTarget || this.renderTarget);
            this.debugPass.render(this.mainPassRenderTarget || this.renderTarget);
            this.renderPasses(this.beforeSelectionPasses, this.renderTarget, false);
            this.selectionEffectPass.render(renderer, this.renderTarget);
            this.renderPasses(this.afterSelectionPasses, this.renderTarget, false);
            this.renderPasses(this.beforeAntialiasingPasses, this.renderTarget, false);
            (this.antialias ? this.fxaaPass : this.copyPass)
                .render(renderer, null, this.renderTarget, undefined, undefined);
            this.renderPasses(this.afterAntialiasingPasses, this.renderTarget, true);
        }
        else {
            // TODO: Post effects are not supported in VR
            this.depthPeelingRenderPass.render(renderer, null); // will be rendered without both depth peeling and edge lines
            this.renderPasses(this.beforeSelectionPasses, null, false); // to render markups plugin
            this.renderPasses(this.afterSelectionPasses, null, false); // to render icons plugin
        }
    }

    private renderPasses(passes: Pass[], renderTarget: WebGLRenderTarget, renderToScreen: boolean): void {
        for (const p of passes) {
            p.renderToScreen = renderToScreen;
            p.render(this.renderingManager.renderer, p.needsSwap ? renderTarget : null, p.needsSwap ? null : renderTarget, undefined, undefined);
        }
    }

    setSize(width: number, height: number): void {
        this.updateAntialias();
        this.renderTarget.setSize(width, height);
        if (this.mainPassRenderTarget) this.mainPassRenderTarget.setSize(width, height);
        this.depthPeelingRenderPass.setSize(width, height);
        this.selectionEffectPass.setSize(width, height);
        this.fxaaPass.setSize(width, height);
        this.beforeSelectionPasses.forEach(p => p.setSize(width, height));
    }

    addPassBeforeSelection(pass: Pass): void {
        this.beforeSelectionPasses.push(pass);
    }

    addPassAfterSelection(pass: Pass): void {
        this.afterSelectionPasses.push(pass);
    }

    addPassBeforeAntialiasing(pass: Pass): void {
        this.beforeAntialiasingPasses.push(pass);
    }

    addPassAfterAntialiasing(pass: Pass): void {
        this.afterAntialiasingPasses.push(pass);
    }
}
