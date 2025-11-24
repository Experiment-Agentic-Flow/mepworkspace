import { WebGLRenderTarget, DepthTexture, RGBAFormat, UnsignedByteType, ShaderMaterial, FloatType, ShaderChunk, NearestFilter } from "three";
import { EffectPass } from "./EffectPass.js";
import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
export class DepthPeelingRenderPass extends Pass {
    renderingManager;
    settingsDispatcher;
    scene;
    camera;
    edgesAndSsaoPass;
    peelRenderTargets;
    combinePeelsPass;
    get depthPeelingEnabled() {
        return this.settingsDispatcher.settings.orderIndependentTransparency &&
            !this.renderingManager.xr.isStarted;
    }
    get peelsCount() {
        return this.peelRenderTargets.length;
    }
    set peelsCount(peelsCount) {
        this.peelRenderTargets = [];
        for (let i = 0; i < peelsCount; i++) {
            const renderTarget = this.createRenderTarget();
            renderTarget.depthTexture = new DepthTexture(undefined, undefined, FloatType);
            this.peelRenderTargets.push(renderTarget);
        }
    }
    constructor(renderingManager, settingsDispatcher, scene, camera, edgesAndSsaoPass) {
        super();
        this.renderingManager = renderingManager;
        this.settingsDispatcher = settingsDispatcher;
        this.scene = scene;
        this.camera = camera;
        this.edgesAndSsaoPass = edgesAndSsaoPass;
        // language=GLSL
        ShaderChunk.depth_peeling_pars_fragment = `
            #define depthPrecisionFix 0.000001
            
            uniform int depthPeelingEnabled;
            uniform int transparent;
            uniform highp sampler2D peelingDepthTexture;
            uniform vec2 viewSize;
            
            void depthPeelingFragment() {
                if (depthPeelingEnabled != 0 && transparent != 0) {
                    float depth = gl_FragCoord.z;
                    float prevDepth = texture2D(peelingDepthTexture, gl_FragCoord.xy / viewSize).r;
                    if (prevDepth + depthPrecisionFix >= depth) discard;
                }   
            }
        `;
        ShaderChunk.depth_peeling_fragment = `depthPeelingFragment();`;
        settingsDispatcher.subscribe("orderIndependentTransparency", () => renderingManager.redraw());
        this.peelsCount = settingsDispatcher.settings.transparencyPeelsCount;
        settingsDispatcher.subscribe("transparencyPeelsCount", () => {
            this.peelsCount = settingsDispatcher.settings.transparencyPeelsCount;
            renderingManager.redraw();
        });
        renderingManager.uniforms.depthPeelingEnabled.value = Number(this.depthPeelingEnabled);
        this.combinePeelsPass = new EffectPass(this.createCombinePeelsMaterial());
    }
    createRenderTarget() {
        return new WebGLRenderTarget(this.renderingManager.width, this.renderingManager.height, {
            format: RGBAFormat,
            type: UnsignedByteType,
            depthBuffer: true,
            stencilBuffer: false,
            minFilter: NearestFilter,
            magFilter: NearestFilter
        });
    }
    createCombinePeelsMaterial() {
        return new ShaderMaterial({
            uniforms: {
                inputBuffer: { value: null },
                depthBuffer: { value: null },
            },
            // language=GLSL
            vertexShader: `
                varying vec2 vUv;
                
                void main() {
                    vUv = uv;
                    gl_Position = vec4(position.xy, 0.0, 1.0);
                }
            `,
            // language=GLSL
            fragmentShader: `
                varying vec2 vUv;
                uniform sampler2D inputBuffer;
                uniform highp sampler2D depthBuffer;

                void main() {
                    gl_FragDepth = texture2D(depthBuffer, vUv).r;
                    gl_FragColor = texture2D(inputBuffer, vUv);
                }
            `,
            transparent: true,
            depthTest: true,
            depthWrite: true
        });
    }
    renderWithDepthPeeling(renderer, renderTarget) {
        this.renderingManager.uniforms.globalTransparent = false;
        renderer.setClearColor(0x000000, 0);
        // Render peel layers into buffers
        for (let i = 0; i < this.peelsCount; i++) {
            this.renderingManager.uniforms.depthPeelingEnabled.value = Number(i > 0);
            this.renderingManager.uniforms.peelingDepthTexture.value = i === 0 ? null : this.peelRenderTargets[i - 1].depthTexture;
            renderer.setRenderTarget(this.peelRenderTargets[i]);
            renderer.clear();
            this.edgesAndSsaoPass.render(renderer, this.peelRenderTargets[i], false, (m) => m.isDepthPeelingMaterial && (m.origTransparent || this.settingsDispatcher.settings.globalOpacity < 1.0) // only transparent meshes
            );
        }
        this.renderingManager.uniforms.globalTransparent = undefined;
        // Render the rest with traditional transparency
        this.renderingManager.uniforms.depthPeelingEnabled.value = Number(true);
        this.renderingManager.uniforms.peelingDepthTexture.value = this.peelRenderTargets[this.peelsCount - 1].depthTexture;
        this.renderingManager.uniforms.globalTransparent = this.settingsDispatcher.settings.globalOpacity < 1.0 ? true : undefined;
        this.edgesAndSsaoPass.render(renderer, renderTarget, true, (m) => m.depthTest // non-depth tested materials will be rendered last
        );
        this.renderingManager.uniforms.globalTransparent = undefined;
        this.renderingManager.uniforms.depthPeelingEnabled.value = Number(false);
        this.renderingManager.uniforms.peelingDepthTexture.value = null;
        // Blit depth peels above
        for (let i = this.peelsCount - 1; i >= 0; i--) {
            this.combinePeelsPass.getFullscreenMaterial().uniforms.inputBuffer.value = this.peelRenderTargets[i].texture;
            this.combinePeelsPass.getFullscreenMaterial().uniforms.depthBuffer.value = this.peelRenderTargets[i].depthTexture;
            this.combinePeelsPass.render(renderer, renderTarget);
        }
        // render non-depth tested materials above everything
        this.renderingManager.uniforms.globalTransparent = this.settingsDispatcher.settings.globalOpacity < 1.0 ? true : undefined;
        this.edgesAndSsaoPass.render(renderer, renderTarget, false, (m) => !m.depthTest);
        this.renderingManager.uniforms.globalTransparent = undefined;
    }
    setSize(width, height) {
        for (const t of this.peelRenderTargets)
            t.setSize(width, height);
        this.edgesAndSsaoPass.setSize(width, height);
    }
    render(renderer, writeBuffer) {
        this.renderingManager.uniforms.globalOpacity.value = this.settingsDispatcher.settings.globalOpacity;
        if (this.depthPeelingEnabled) {
            this.renderWithDepthPeeling(renderer, writeBuffer);
        }
        else {
            this.renderingManager.uniforms.globalTransparent = this.settingsDispatcher.settings.globalOpacity < 1.0 ? true : undefined;
            this.edgesAndSsaoPass.render(renderer, writeBuffer, true, () => true);
            this.renderingManager.uniforms.globalTransparent = undefined;
        }
    }
}
//# sourceMappingURL=DepthPeelingRenderPass.js.map