import { DoubleSide, } from "three";
import { EffectPass } from "./../EffectPass.js";
import { OutlineEffectNodeMaterial } from "./OutlineEffectNodeMaterial.js";
import { SelectionEffectPass } from "../SelectionEffectPass.js";
import { MeshBasicNodeMaterial, wgslFn, uniform, color, float, uv, texture, } from "../../Three.WebGPU.js";
export class WebGPUSelectionEffectPass extends SelectionEffectPass {
    maskMaterial;
    constructor(api, renderingManager, selectionColor) {
        const material = new MeshBasicNodeMaterial();
        // @ts-ignore
        super(api, material, renderingManager);
        const uniforms = [
            uniform(color(selectionColor)).label('color'),
            uniform(float(this.fillStrength)).label('fillStrength'),
            uniform(float(this.edgeStrength)).label('edgeStrength'),
            texture(this.renderTargetMask.texture).label('maskTexture'),
            texture(this.renderTargetOutline.texture).label('outlineTexture'),
        ];
        // language=wgsl
        const calculateColorNode = wgslFn(`
             fn calculateColor(uv: vec2<f32>) -> vec4<f32> {
                var U = object;
                var correctedUv: vec2<f32> = vec2(uv.x, 1.0 - uv.y);
                var edge: f32 = textureSample(outlineTexture, outlineTexture_sampler, correctedUv).r;
                var mask: f32 = textureSample(maskTexture, maskTexture_sampler, correctedUv).r;
                
                edge = clamp(edge * U.edgeStrength * mask, 0.0, 1.0);
                mask = (1.0 - mask) * U.fillStrength;
                return vec4<f32>(U.color, edge + mask);
            }
        `, uniforms);
        material.colorNode = calculateColorNode({ uv: uv() });
        material.transparent = true;
        material.depthTest = false;
        material.depthWrite = false;
        material.needsUpdate = true;
        this.maskMaterial = new MeshBasicNodeMaterial();
        this.maskMaterial.colorNode = color(this.maskColor);
        this.maskMaterial.side = DoubleSide;
        // @ts-ignore
        this.outlinePass = new EffectPass(new OutlineEffectNodeMaterial(this.renderTargetMask.texture));
    }
}
//# sourceMappingURL=WebGPUSelectionEffectPass.js.map