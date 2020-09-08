import {
    Scene, Camera, WebGLRenderer, WebGLRenderTarget,
    DepthTexture, RGBAFormat, UnsignedByteType, ShaderMaterial,
    FloatType, UnsignedIntType
} from "three";
import { RenderingManager } from "./RenderingManager";
import { Settings } from "../Settings";
import { ScreenPass } from "./ScreenPass";
import { EffectPass } from "./EffectPass";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial";

export class DepthPeelingRenderPass extends ScreenPass {
    globalOpacity: number = 1.0;

    private readonly peelsCount = 2;

    private peelRenderTargets: WebGLRenderTarget[] = [];
    private depthTextures: DepthTexture[] = [];
    private combinePeelsPass: EffectPass;
    private backgroundMaterial: ShaderMaterial;

    private get depthPeelingEnabled(): boolean {
        return this.settings.orderIndependentTransparency &&
            this.renderingManager.isFragDepthAvailable() && this.renderingManager.isDepthTextureAvailable();
    }

    constructor(private renderingManager: RenderingManager, private settings: Settings, public scene: Scene, public camera: Camera) {
        super();
        settings.orderIndependentTransparencySubject.subscribe(() => renderingManager.redraw());

        renderingManager.uniforms.depthPeelingEnabled.value = Number(this.depthPeelingEnabled);

        for (let i = 0; i < this.peelsCount; i++) {
            this.peelRenderTargets.push(new WebGLRenderTarget(renderingManager.width, renderingManager.height, { format: RGBAFormat, type: UnsignedByteType }));
            this.depthTextures.push(new DepthTexture(undefined, undefined, renderingManager.isWebgl2() ? FloatType : UnsignedIntType));
            this.peelRenderTargets[i].depthTexture = this.depthTextures[i];
        }
        this.combinePeelsPass = new EffectPass(this.createCombinePeelsMaterial(), false);
        // required because webgl1.0 does not support float depth textures, UnsignedInt lacks precision
        this.renderingManager.uniforms.depthPrecisionFix.value = renderingManager.isWebgl2() ? 0 : 0.00001;
    }

    private createCombinePeelsMaterial(): ShaderMaterial {
        const mat = new ShaderMaterial({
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
                uniform sampler2D depthBuffer;

                void main() {
                    gl_FragDepthEXT = texture2D(depthBuffer, vUv).r;
                    gl_FragColor = texture2D(inputBuffer, vUv);
                }
            `,
            transparent: true,
            depthTest: true,
            depthWrite: false
        });
        mat.extensions.fragDepth = true;
        return mat;
    }

    private setBackgroundMaterial(renderer: WebGLRenderer): void {
        const renderList = renderer.renderLists.get(this.scene, this.camera);
        if (renderList.opaque && renderList.opaque.length) {
            // background is the first opaque object of the scene (check WebGLBackground.js)
            this.backgroundMaterial = renderList.opaque[0].material as ShaderMaterial;
        }
    }

    getBackgroundMaterial(): ShaderMaterial {
        return this.backgroundMaterial;
    }

    private renderWithDepthPeeling(renderer: WebGLRenderer, renderTarget: WebGLRenderTarget): void {
        // Render peel layers into buffers
        this.renderingManager.traverseMaterials((o, m) =>
            m.visible = (m as DepthPeelingMaterial).isDepthPeelingMaterial && (m.transparent || this.globalOpacity < 1.0) // only transparent meshes
        );

        this.renderingManager.uniforms.globalTransparent = false;
        const background = this.scene.background;
        this.scene.background = null;
        renderer.setClearColor(0x000000, 0);

        for (let i = 0; i < this.peelsCount; i++) {
            this.renderingManager.uniforms.depthPeelingEnabled.value = Number(i > 0);
            this.renderingManager.uniforms.peelingDepthTexture.value = i === 0 ? null : this.depthTextures[i - 1];
            renderer.setRenderTarget(this.peelRenderTargets[i]);
            renderer.clear();
            renderer.render(this.scene, this.camera);
        }

        this.scene.background = background;
        this.renderingManager.uniforms.globalTransparent = undefined;

        // Render the rest with traditional transparency
        this.renderingManager.uniforms.depthPeelingEnabled.value = Number(true);
        this.renderingManager.uniforms.peelingDepthTexture.value = this.depthTextures[this.peelsCount - 1];
        this.renderingManager.traverseMaterials((o, m) => m.visible = m.depthTest);
        this.renderTraditional(renderer, renderTarget);
        this.renderingManager.uniforms.depthPeelingEnabled.value = Number(false);
        this.renderingManager.uniforms.peelingDepthTexture.value = null;
        this.setBackgroundMaterial(renderer);

        // Blit depth peels above
        for (let i = this.peelsCount - 1; i >= 0; i--) {
            this.combinePeelsPass.getFullscreenMaterial().uniforms.inputBuffer.value = this.peelRenderTargets[i].texture;
            this.combinePeelsPass.getFullscreenMaterial().uniforms.depthBuffer.value = this.depthTextures[i];
            this.combinePeelsPass.render(renderer, undefined, renderTarget);
        }

        // render non-depth tested materials above everything
        this.scene.background = null;
        this.renderingManager.traverseMaterials((o, m) => m.visible = !m.depthTest);
        this.renderTraditional(renderer, renderTarget);
        this.scene.background = background;
        this.renderingManager.traverseMaterials((o, m) => m.visible = true);
    }

    private renderTraditional(renderer: WebGLRenderer, renderTarget: WebGLRenderTarget): void {
        this.renderingManager.uniforms.globalTransparent = this.globalOpacity < 1.0 ? true : undefined;
        renderer.autoClear = false;
        renderer.setRenderTarget(renderTarget);
        if (renderTarget && this.scene.background) renderer.clearDepth(); // required for rendering potree without FragDepth extension
        renderer.render(this.scene, this.camera);
        this.renderingManager.uniforms.globalTransparent = undefined;
    }

    setSize(width: number, height: number): void {
        for (let i = 0; i < this.peelsCount; i++)
            this.peelRenderTargets[i].setSize(width, height);
    }

    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void {
        this.renderingManager.uniforms.globalOpacity.value = this.globalOpacity;
        const rt = this.renderToScreen ? null : readBuffer;
        if (this.depthPeelingEnabled)
            this.renderWithDepthPeeling(renderer, rt);
        else {
            this.renderTraditional(renderer, rt);
            this.setBackgroundMaterial(renderer);
        }
    }
}
