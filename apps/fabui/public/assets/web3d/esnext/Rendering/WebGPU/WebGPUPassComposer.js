import { PassComposer } from "../PassComposer.js";
import { DepthTexture, FloatType, RenderTarget } from "three";
import { WebGPUEdgesAndSsaoRenderPass } from "./WebGPUEdgesAndSsaoRenderPass.js";
import { WebGPUSelectionEffectPass } from "./WebGPUSelectionEffectPass.js";
import { WebGPUBackground } from "./WebGPUBackground.js";
import { texture, PostProcessing } from "../../Three.WebGPU.js";
import { fxaa } from "./FXAANode.js";
const trueFn = () => true;
export class WebGPUPassComposer extends PassComposer {
    edgesAndSsaoRenderPass;
    selectionEffectPass;
    background;
    postProcessing;
    fxaaPass;
    constructor(api, renderingManager) {
        super(api, renderingManager);
        this.background = new WebGPUBackground(this.api, this.renderingManager);
        this.selectionEffectPass = new WebGPUSelectionEffectPass(this.api, renderingManager, this.api.settingsDispatcher.settings.selectionColor);
        this.api.selectionEffectPass = this.selectionEffectPass;
        // TODO: Samples and filter?
        this.renderTarget = new RenderTarget(this.renderingManager.width, this.renderingManager.height, {
            stencilBuffer: false,
            depthTexture: new DepthTexture(undefined, undefined, FloatType),
        });
        this.mainRenderTarget = new RenderTarget(this.renderingManager.width, this.renderingManager.height, {
            stencilBuffer: false,
            depthTexture: new DepthTexture(undefined, undefined, FloatType),
        });
        this.edgesAndSsaoRenderPass = new WebGPUEdgesAndSsaoRenderPass(this.api, this.renderingManager);
        this.postProcessing = new PostProcessing(this.getRenderer());
        this.postProcessing.outputColorTransform = false;
        this.fxaaPass = fxaa(texture(this.renderTarget.texture));
        this.updateFxaa();
    }
    getRenderer() {
        return this.renderingManager.renderer;
    }
    render(renderMain = true) {
        const renderer = this.getRenderer();
        renderer.autoClear = false;
        renderer.autoClearColor = false;
        renderer.autoClearDepth = false;
        if (renderMain) {
            renderer.setClearColor(0x000000, 0);
            renderer.setRenderTarget(this.mainRenderTarget);
            this.background.render();
            // TODO: BeforeMainPasses
            this.edgesAndSsaoRenderPass.render(renderer, this.mainRenderTarget, true, trueFn);
            // TODO: BeforeSelectionPasses
            this.selectionEffectPass.render(renderer, this.mainRenderTarget);
        }
        this.blit(this.mainRenderTarget, this.renderTarget);
        this.renderPasses(this.afterSelectionPasses, this.renderTarget, false);
        this.renderPasses(this.beforeAntialiasingPasses, this.renderTarget, false);
        renderer.setRenderTarget(null);
        this.postProcessing.render();
        this.renderPasses(this.afterAntialiasingPasses, this.renderTarget, true);
    }
    blit(src, dst) {
        const renderer = this.getRenderer();
        // WebGPU does not have a blit function, so do the closest equivalent:
        renderer.copyTextureToTexture(src.texture, dst.texture);
        renderer.copyTextureToTexture(src.depthTexture, dst.depthTexture);
    }
    updateFxaa() {
        this.fxaaEnabled = this.api.settingsDispatcher.settings.fxaa !== false;
        if (this.fxaaEnabled)
            this.postProcessing.outputNode = this.fxaaPass;
        else
            this.postProcessing.outputNode = texture(this.renderTarget.texture);
        this.postProcessing.needsUpdate = true;
        if (this.api.renderingManager)
            this.api.renderingManager.redraw();
    }
    setSize(width, height) {
        super.setSize(width, height);
        this.edgesAndSsaoRenderPass.setSize(width, height);
        // Free render target doesn't otherwise get updated by Three.js backend, so we have to update it manually:
        this.getRenderer()._textures?.updateRenderTarget(this.renderTarget);
    }
}
//# sourceMappingURL=WebGPUPassComposer.js.map