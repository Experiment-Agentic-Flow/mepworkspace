import { Background } from "../Background.js";
import { FrontSide, Matrix3 } from "three";
import { wgslFn, attribute, uv, mat3 } from "../../Three.WebGPU.js";
import { commonWgsl } from "./common.wgsl.js";
import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
export class WebGPUBackground extends Background {
    createPlaneMaterial() {
        const planeMaterial = new Web3DNodeMaterial();
        planeMaterial.side = FrontSide;
        planeMaterial.depthTest = false;
        planeMaterial.depthWrite = false;
        planeMaterial.addUniform('uvTransform', mat3(new Matrix3()));
        planeMaterial.addUniform('t2D', undefined, 'texture');
        // language=wgsl
        const colorNode = wgslFn(`
            fn getColor(uv: vec2<f32>) -> vec4<f32> {
                var U = object;
                var transformedUV: vec2<f32> = (U.uvTransform * vec3(uv, 1.0)).xy;
                var color: vec4<f32> = textureSample(t2D, t2D_sampler, transformedUV);
                var dithered: vec3<f32> = dithering(color.rgb, transformedUV);
                return vec4<f32>(dithered, color.a);
            }
            ${commonWgsl}
        `, planeMaterial.getUniformsList());
        // language=wgsl
        const vertexNode = wgslFn(`
            fn getPosition(position: vec3<f32>) -> vec4<f32> {
                return vec4(position.xy, 1.0, 1.0);
            }
        `);
        const params = {
            position: attribute('position', 'vec3'),
            uv: uv()
        };
        planeMaterial.vertexNode = vertexNode(params);
        planeMaterial.colorNode = colorNode(params);
        return planeMaterial;
    }
    renderCubemap() {
        throw new Error("Not implemented"); // TODO
    }
}
//# sourceMappingURL=WebGPUBackground.js.map