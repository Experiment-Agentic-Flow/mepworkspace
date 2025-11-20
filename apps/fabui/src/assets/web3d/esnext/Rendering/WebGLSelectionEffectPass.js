import { DoubleSide, MeshBasicMaterial, ShaderMaterial, Uniform, } from "three";
import { EffectPass } from "./EffectPass.js";
import { OutlineEffectMaterial } from "./OutlineEffectMaterial.js";
import { SelectionEffectPass } from "./SelectionEffectPass.js";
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
export class WebGLSelectionEffectPass extends SelectionEffectPass {
    maskMaterial;
    constructor(api, renderingManager, selectionColor) {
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
        });
        super(api, material, renderingManager);
        material.transparent = true;
        material.uniforms.maskTexture = new Uniform(null);
        material.uniforms.edgeTexture = new Uniform(null);
        material.uniforms.edgeStrength = new Uniform(this.edgeStrength);
        material.uniforms.fillStrength = new Uniform(this.fillStrength);
        material.uniforms.color = new Uniform(selectionColor);
        this.getFullscreenMaterial().uniforms.maskTexture.value = this.renderTargetMask.texture;
        this.getFullscreenMaterial().uniforms.edgeTexture.value = this.renderTargetOutline.texture;
        this.maskMaterial = new MeshBasicMaterial({ color: this.maskColor, side: DoubleSide });
        this.outlinePass = new EffectPass(new OutlineEffectMaterial());
        this.outlinePass.getFullscreenMaterial().uniforms.maskTexture.value = this.renderTargetMask.texture;
    }
}
//# sourceMappingURL=WebGLSelectionEffectPass.js.map