import {
    AdditiveBlending, WebGLRenderer, Scene, WebGLRenderTarget, Uniform, MeshBasicMaterial, LinearFilter, RGBFormat, Color, DoubleSide, ShaderMaterial, ShaderMaterialParameters,
    Mesh, LineSegments, Points, BufferGeometry
} from "three";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";
import { EffectPass } from "./EffectPass";
import { CameraSubject } from "../CameraSubject";
import { colorToThreeJS } from "../Helpers/Utils";
import { DisplayGroup } from "./DisplayGroup";
import { OutlineEdgesMaterial } from "./OutlineEdgesMaterial";

// language=GLSL
const fragment = `
varying vec2 vUv;    
    
uniform sampler2D edgeTexture;
uniform sampler2D maskTexture;

uniform vec3 color;
uniform float edgeStrength;
uniform float fillStrength;

void main() {
	float edge = texture2D(edgeTexture, vUv).r;
	float mask = texture2D(maskTexture, vUv).r;

	edge = clamp(edge * edgeStrength * mask, 0.0, 1.0);
	mask = (1.0 - mask) * fillStrength;
    gl_FragColor = vec4(color, edge + mask);
}
`;

export class SelectionEffectPass extends EffectPass {
    private selectionScene: Scene;
    private renderTargetMask: WebGLRenderTarget;
    private renderTargetEdges: WebGLRenderTarget;
    private maskPass: RenderPass;
    private outlineEdgesPass: EffectPass;
    private maskMaterial: MeshBasicMaterial;
    private shouldClear: boolean;

    constructor(camera: CameraSubject) {
        const material = new ShaderMaterial({
            uniforms: {},
            // language=GLSL
            vertexShader: `
                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position.xy, 0.0, 1.0);
                }
            `,
            fragmentShader: fragment,
            transparent: true,
            depthTest: false,
            depthWrite: false
        } as ShaderMaterialParameters);
        super(material, true);
        material.transparent = true;

        material.uniforms.maskTexture = new Uniform(null);
        material.uniforms.edgeTexture = new Uniform(null);
        material.uniforms.edgeStrength = new Uniform(5.0);
        material.uniforms.fillStrength = new Uniform(0.25);
        material.uniforms.color = new Uniform(colorToThreeJS(0xffcc00));

        this.selectionScene = new Scene();

        this.renderTargetMask = new WebGLRenderTarget(1, 1, {
            minFilter: LinearFilter,
            magFilter: LinearFilter
        });
        this.renderTargetMask.texture.generateMipmaps = false;
        this.renderTargetMask.texture.format = RGBFormat;
        this.renderTargetMask.texture.name = "Outline.Mask";
        this.getFullscreenMaterial().uniforms.maskTexture.value = this.renderTargetMask.texture;

        this.renderTargetEdges = new WebGLRenderTarget(1, 1, {
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            stencilBuffer: false,
            depthBuffer: false,
            format: RGBFormat
        });
        this.renderTargetEdges.texture.name = "Outline.Edges";
        this.renderTargetEdges.texture.generateMipmaps = false;
        this.getFullscreenMaterial().uniforms.edgeTexture.value = this.renderTargetEdges.texture;

        this.maskPass = new RenderPass(this.selectionScene, camera.value);
        this.maskPass.clearColor = new Color(0xffffff);
        this.maskPass.clearAlpha = 1;

        camera.subscribe(c => this.maskPass.camera = c);
        this.maskMaterial = new MeshBasicMaterial({color: 0x000000, side: DoubleSide});

        this.outlineEdgesPass = new EffectPass(new OutlineEdgesMaterial(), false);
        this.outlineEdgesPass.getFullscreenMaterial().uniforms.maskTexture.value = this.renderTargetMask.texture;

        this.shouldClear = true;
    }

    addObject(modelId: string, id: number | string, object: Mesh | LineSegments | Points, groups: DisplayGroup[]= [{start: 0, count: Infinity}]): SelectionEffectPass {
        let cloned = this.selectionScene.getObjectByName(modelId + id.toString()) as Mesh | LineSegments | Points;
        if (!cloned) {
            cloned = object.clone(false);
            cloned.name = modelId + id.toString();
            cloned.matrixAutoUpdate = false;
            cloned.matrix = object.matrixWorld;
            cloned.geometry = new BufferGeometry();
            cloned.material = object instanceof Points ? object.material : [this.maskMaterial];
            this.selectionScene.add(cloned);
        }

        const geom = cloned.geometry as BufferGeometry;
        const g = object.geometry as BufferGeometry;
        geom.setIndex(g.getIndex());
        geom.setAttribute("position", g.getAttribute("position"));
        if (cloned instanceof Points) {
            geom.setAttribute("pointUv", g.getAttribute("pointUv"));
            if (g.getAttribute("pointSize"))
                geom.setAttribute("pointSize", g.getAttribute("pointSize"));
        }
        geom.clearGroups();
        for (const group of groups)
            geom.addGroup(group.start, group.count, 0);
        return this;
    }

    removeObject(modelId: string, id: number | string): SelectionEffectPass {
        const cloned = this.selectionScene.getObjectByName(modelId + id.toString());
        this.selectionScene.remove(cloned);
        if (this.selectionScene.children.length === 0)
            this.shouldClear = true;
        return this;
    }

    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void {
        if (this.selectionScene.children.length > 0 || this.shouldClear) {
            this.maskPass.render(renderer, undefined, this.renderTargetMask, undefined, undefined);
            this.outlineEdgesPass.render(renderer, undefined, this.renderTargetEdges);
            super.render(renderer, undefined, undefined);
            this.shouldClear = false;
        }
    }

    setSize(width: number, height: number): void {
        this.renderTargetMask.setSize(width, height);

        // 0.9 adds a bit of free blur
        const w = width / window.devicePixelRatio * 0.9;
        const h = height / window.devicePixelRatio * 0.9;
        this.maskPass.setSize(w, h);
        this.renderTargetEdges.setSize(w, h);
        (this.outlineEdgesPass.getFullscreenMaterial() as OutlineEdgesMaterial).setTexelSize(2.4 / width * window.devicePixelRatio, 2.4 / height * window.devicePixelRatio);
        this.shouldClear = true;
    }
}
