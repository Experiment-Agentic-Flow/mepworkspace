import { DataTexture, DepthTexture, FloatType, HalfFloatType, LinearFilter, RGBAFormat, UnsignedByteType, Vector2, Matrix4, WebGLRenderTarget, RenderTarget, LinearSRGBColorSpace, RGFormat, NearestFilter } from "three";
import { EffectPass } from "./EffectPass.js";
import { Texture } from "three";
import { disposeImage } from "../Helpers/common-utils.js";
export class EdgesAndSsaoRenderPass {
    api;
    renderingManager;
    multiRenderTarget;
    ssaoRenderTarget;
    ssaoSimpleRenderTarget;
    edgesPass;
    ssaoPass;
    ssaoSimplePass;
    noiseTexture;
    texelSize = new Vector2();
    cameraNearFar = new Vector2();
    prevCameraMatrixWorld = new Matrix4();
    colorTexture;
    normalTexture;
    flagsAndCutsTexture;
    depthTexture;
    constructor(api, renderingManager) {
        this.api = api;
        this.renderingManager = renderingManager;
        this.init();
        api.settingsDispatcher.subscribe("renderEdges", () => this.init());
    }
    get renderEdges() {
        return this.api.settingsDispatcher.settings.renderEdges &&
            !this.renderingManager.xr.isStarted;
    }
    init() {
        if (this.renderEdges && !this.multiRenderTarget) {
            if (this.api.settingsDispatcher.settings.msaa)
                console.warn("RenderEdges look bad with MSAA, use FXAA instead");
            this.colorTexture = this.createTexture(UnsignedByteType, RGBAFormat, "color");
            this.normalTexture = this.createTexture(FloatType, RGBAFormat, "normal");
            this.flagsAndCutsTexture = this.createTexture(HalfFloatType, RGFormat, "flagsAndCuts");
            this.depthTexture = new DepthTexture(undefined, undefined, FloatType);
            this.multiRenderTarget = new WebGLRenderTarget(undefined, undefined, { samples: this.api.settingsDispatcher.settings.msaa ? 4 : 0, minFilter: NearestFilter, magFilter: NearestFilter });
            this.multiRenderTarget.textures = [this.colorTexture, this.normalTexture, this.flagsAndCutsTexture];
            this.multiRenderTarget.depthTexture = this.depthTexture;
            this.noiseTexture = this.createNoiseTexture();
            this.ssaoRenderTarget = new RenderTarget(1, 1, {
                minFilter: LinearFilter,
                magFilter: LinearFilter
            });
            this.ssaoSimpleRenderTarget = this.ssaoRenderTarget.clone();
            this.ssaoPass = new EffectPass(this.createSsaoMaterial(false));
            this.ssaoSimplePass = new EffectPass(this.createSsaoMaterial(true));
            this.edgesPass = new EffectPass(this.createEdgesMaterial());
            this.setSize(this.renderingManager.width, this.renderingManager.height);
        }
    }
    render(renderer, renderTarget, renderSsao, shouldRenderMaterial) {
        if (this.renderEdges)
            this.renderWithEdges(renderer, renderTarget, renderSsao, shouldRenderMaterial);
        else
            this.renderWithoutEdges(renderer, renderTarget, shouldRenderMaterial);
    }
    renderWithoutEdges(renderer, renderTarget, shouldRenderMaterial) {
        let shouldRenderAnything = false;
        this.renderingManager.traverseMaterials((o, m) => {
            const srm = shouldRenderMaterial(m);
            shouldRenderAnything = shouldRenderAnything || srm;
            return m.visible = srm;
        });
        if (!shouldRenderAnything)
            return; // early optimization
        // @ts-ignore
        renderer.setRenderTarget(renderTarget);
        renderer.render(this.api.scene, this.api.camera);
    }
    createTexture(type, format, name = "") {
        const texture = new Texture({ width: this.renderingManager.width, height: this.renderingManager.height }, undefined, undefined, undefined, NearestFilter, NearestFilter, format, type, undefined, LinearSRGBColorSpace // NB: Apparently it is crucial to define this explicitly for the current WebGPU Three.js implementation
        );
        texture.isRenderTargetTexture = true;
        texture.name = name;
        return texture;
    }
    createNoiseTexture() {
        const size = 100;
        const noiseData = new Uint8Array(size * size * 4);
        for (let i = 0; i < noiseData.length; ++i)
            noiseData[i] = Math.random() * 255;
        const t = new DataTexture(noiseData, size, size, RGBAFormat);
        t.onUpdate = disposeImage;
        t.needsUpdate = true;
        return t;
    }
    setSize(width, height) {
        if (this.multiRenderTarget) {
            this.multiRenderTarget.setSize(width, height);
            // pixelRatio might be different from devicePixelRation when rendering a screenshot
            const screenWidth = width / this.renderingManager.renderer.getPixelRatio();
            const screenHeight = height / this.renderingManager.renderer.getPixelRatio();
            this.texelSize.set(1 / screenWidth, 1 / screenHeight);
            // SSAO simple render target is smaller for optimization
            this.ssaoRenderTarget.setSize(width, height);
            this.ssaoSimpleRenderTarget.setSize(screenWidth * 0.7, screenHeight * 0.7);
        }
    }
    dispose() {
        if (this.multiRenderTarget)
            this.multiRenderTarget.dispose();
        if (this.ssaoRenderTarget)
            this.ssaoRenderTarget.dispose();
        if (this.ssaoSimpleRenderTarget)
            this.ssaoSimpleRenderTarget.dispose();
        if (this.edgesPass)
            this.edgesPass.dispose();
        if (this.ssaoPass)
            this.ssaoPass.dispose();
        if (this.noiseTexture)
            this.noiseTexture.dispose();
        if (this.colorTexture)
            this.colorTexture.dispose();
        if (this.normalTexture)
            this.normalTexture.dispose();
        if (this.flagsAndCutsTexture)
            this.flagsAndCutsTexture.dispose();
        if (this.depthTexture)
            this.depthTexture.dispose();
    }
}
//# sourceMappingURL=EdgesAndSsaoRenderPass.js.map