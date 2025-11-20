import { WebGLBackground } from "./WebGLBackground.js";
import { WebGLEdgesAndSsaoRenderPass } from "./WebGLEdgesAndSsaoRenderPass.js";
import { DepthPeelingRenderPass } from "./DepthPeelingRenderPass.js";
import { FXAAPass } from "./FXAAPass.js";
import { DepthTexture, FloatType, LinearFilter, NearestFilter, WebGLRenderTarget, } from "three";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { DebugRenderPass } from "./DebugRenderPass.js";
import { WebGLSelectionEffectPass } from "./WebGLSelectionEffectPass.js";
import { PassComposer } from "./PassComposer.js";
import { CopyWithDepthShader } from "./CopyWithDepthShader.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";
export class WebGLPassComposer extends PassComposer {
    edgesAndSsaoRenderPass;
    selectionEffectPass;
    background;
    depthPeelingRenderPass;
    debugPass;
    fxaaPass;
    copyPassWithDepth;
    copyPass;
    fxaaAuto;
    constructor(api, renderingManager) {
        super(api, renderingManager);
        this.updateFxaa();
        this.renderTarget = new WebGLRenderTarget(this.renderingManager.width, this.renderingManager.height, {
            stencilBuffer: false,
            samples: this.renderingManager.msaaSamples,
            minFilter: LinearFilter, magFilter: LinearFilter, // Linear required for FXAA
            depthTexture: new DepthTexture(undefined, undefined, FloatType)
        });
        this.mainRenderTarget = new WebGLRenderTarget(this.renderingManager.width, this.renderingManager.height, {
            stencilBuffer: false,
            samples: this.renderingManager.msaaSamples,
            minFilter: NearestFilter, magFilter: NearestFilter,
            depthTexture: new DepthTexture(undefined, undefined, FloatType)
        });
        this.background = new WebGLBackground(this.api, this.renderingManager);
        this.edgesAndSsaoRenderPass = new WebGLEdgesAndSsaoRenderPass(this.api, this.renderingManager);
        this.depthPeelingRenderPass = new DepthPeelingRenderPass(this.renderingManager, this.api.settingsDispatcher, this.api.scene, this.api.camera, this.edgesAndSsaoRenderPass);
        this.debugPass = new DebugRenderPass(this.api);
        this.selectionEffectPass = new WebGLSelectionEffectPass(this.api, this.renderingManager, this.api.settingsDispatcher.settings.selectionColor);
        this.api.selectionEffectPass = this.selectionEffectPass;
        this.fxaaPass = new FXAAPass();
        this.copyPassWithDepth = new ShaderPass(CopyWithDepthShader);
        this.copyPass = new ShaderPass(CopyShader);
    }
    updateFxaa() {
        this.fxaaAuto = this.api.settingsDispatcher.settings.fxaa === undefined && this.api.settingsDispatcher.settings.antialias === undefined;
        this.fxaaEnabled = this.fxaaAuto
            ? !this.api.settingsDispatcher.settings.msaa && devicePixelRatio <= 1 && !this.renderingManager.isMobile()
            : this.api.settingsDispatcher.settings.fxaa || this.api.settingsDispatcher.settings.antialias;
        if (this.api.settingsDispatcher.settings.msaa && this.fxaaEnabled)
            console.warn("Enabling MSAA and FXAA at the same time is a bad idea, choose one antialiasing algorithm");
        if (this.api.renderingManager)
            this.api.renderingManager.redraw();
    }
    render(renderMain = true) {
        const renderer = this.renderingManager.renderer;
        renderer.autoClear = false;
        renderer.autoClearColor = false;
        renderer.autoClearDepth = false;
        renderer.renderTimeLimit = this.renderingManager.fullRender ||
            !this.api.settingsDispatcher.settings.progressiveRendering ||
            this.api.settingsDispatcher.settings.continuousRendering ||
            this.api.renderingManager.xr.isStarted ? undefined : 30;
        renderer.renderStartTime = performance.now();
        if (!this.api.renderingManager.xr.isStarted) {
            if (renderMain) {
                renderer.setClearColor(0x000000, 0);
                renderer.setRenderTarget(this.mainRenderTarget);
                this.background.render();
                this.renderPasses(this.beforeMainPasses, this.mainRenderTarget, false);
                this.depthPeelingRenderPass.render(renderer, this.mainRenderTarget);
                this.debugPass.render(this.mainRenderTarget);
                this.renderPasses(this.beforeSelectionPasses, this.mainRenderTarget, false);
                this.selectionEffectPass.render(renderer, this.mainRenderTarget);
            }
            this.blit(this.mainRenderTarget, this.renderTarget);
            this.renderPasses(this.afterSelectionPasses, this.renderTarget, false);
            this.renderPasses(this.beforeAntialiasingPasses, this.renderTarget, false);
            renderer.setRenderTarget(this.renderTarget); // threejs magic ?
            this.renderFxaa();
            this.renderPasses(this.afterAntialiasingPasses, this.renderTarget, true);
        }
        else {
            // TODO: Post effects are not supported in VR
            this.background.render();
            const rt = renderer.getRenderTarget();
            this.renderPasses(this.beforeMainPasses, rt, false);
            this.renderingManager.renderer.render(this.api.scene, this.api.camera);
            this.renderPasses(this.beforeSelectionPasses, rt, false);
            this.renderPasses(this.afterSelectionPasses, rt, false);
        }
        renderer.renderTimeLimit = undefined;
    }
    blit(src, dst) {
        const renderer = this.renderingManager.renderer;
        renderer.setRenderTarget(dst);
        if (this.api.settingsDispatcher.settings.msaa) {
            // Blit doesn't work with multisampled buffers, do copy pass instead (slower)
            renderer.clearDepth();
            this.copyPassWithDepth.uniforms.depthTexture.value = src.depthTexture;
            this.copyPassWithDepth.render(renderer, dst, src, undefined, undefined);
        }
        else {
            this.renderingManager.renderer.blit(src, dst);
        }
    }
    renderFxaa() {
        (this.fxaaEnabled || this.fxaaAuto && !this.api.settingsDispatcher.settings.msaa && (this.renderingManager.fullRender || performance.now() - this.renderingManager.renderer.renderStartTime < 13) ? this.fxaaPass : this.copyPass)
            .render(this.renderingManager.renderer, null, this.renderTarget, undefined, undefined);
    }
    setSize(width, height) {
        this.updateFxaa();
        super.setSize(width, height);
        this.depthPeelingRenderPass.setSize(width, height);
        this.fxaaPass.setSize(width, height);
    }
    dispose() {
        super.dispose();
        this.depthPeelingRenderPass.dispose();
        this.debugPass.dispose();
        this.fxaaPass.dispose();
        this.copyPass.dispose();
        this.copyPassWithDepth.dispose();
    }
}
//# sourceMappingURL=WebGLPassComposer.js.map