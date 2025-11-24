import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
import { darkModePhong, defaultPhong } from "./../Web3DMeshMaterial.js";
import { Color } from "three";
import { wgslFn, color, uv, positionView, normalView, normalFlat, attribute, outputStruct } from "../../Three.WebGPU.js";
// @ts-ignore
import { wgsl } from "wgsl-preprocessor/wgsl-preprocessor.js";
import { commonWgsl } from "./common.wgsl.js";
const _color = new Color();
export class Web3DMeshNodeMaterial extends Web3DNodeMaterial {
    parameters;
    isWeb3DMeshNodeMaterial = true;
    set renderEdges(value) {
        this.parameters.renderEdges = value;
        this.createNodes();
    }
    get renderEdges() {
        return this.parameters.renderEdges;
    }
    set preciseEdges(value) {
        this.parameters.preciseEdges = value;
        this.createNodes();
    }
    get preciseEdges() {
        return this.parameters.preciseEdges;
    }
    constructor(parameters, globalUniforms) {
        const params = Object.assign({}, parameters);
        delete params.isDoubleGeometryPart;
        delete params.color;
        delete params.map;
        delete params.phong;
        delete params.physical;
        delete params.outputNormalEdgeBuffer;
        delete params.renderEdges;
        delete params.vertexInterpolation;
        delete params.instancing;
        delete params.id;
        delete params.preciseEdges;
        super(params);
        this.parameters = parameters;
        this.side = parameters.side;
        this.transparent = parameters.transparent;
        this.parameters.renderEdges = this.parameters.renderEdges ?? true;
        this.parameters.preciseEdges = this.parameters.preciseEdges ?? false;
        this.addUniform("opacity", parameters.opacity ?? 1);
        this.addUniform("color", color(_color.copy(parameters.color).getHex()));
        this.addUniform("ambient", parameters.phong.ambient);
        this.addUniform("intensity", parameters.phong.intensity);
        this.addUniform("specular", parameters.phong.specular);
        this.addUniform("specularHardness", parameters.phong.specularHardness);
        this.addUniform("uId", parameters.id || 0);
        if (this.parameters.map)
            this.addUniform("texture", this.parameters.map);
        this.createNodes();
    }
    createNodes() {
        // Texture
        let textureParamsFragment = "";
        let textureLookupFragment = `vec4<f32>(1.0)`;
        if (this.parameters.map) {
            textureParamsFragment = `uv: vec2<f32>`;
            textureLookupFragment = `textureSample(texture, texture_sampler, vec2(uv.x, 1 - uv.y))`;
        }
        // language=wgsl
        const mainColorNode = wgslFn(`
            fn mainColor(vPosition: vec4<f32>, vNormal: vec3<f32>, ${textureParamsFragment}) -> vec4<f32> {
                var U = object;
                var texel: vec4<f32> = ${textureLookupFragment};
                var diffuse: vec4<f32> = vec4(U.color, U.opacity) * texel; // TODO: Opacity
                var color: vec4<f32> = calculateColor(diffuse, vPosition, vNormal);
                var dithered: vec3<f32> = dithering(color.rgb, vPosition.xy);                
                return vec4<f32>(dithered, color.a);
            }

            fn calculateColor(diffuse: vec4<f32>, vPosition: vec4<f32>, vNormal: vec3<f32>) -> vec4<f32> {
                var U = object;

                // Clamp color to avoid loosing details in absolute black and white color values
                var clampedColor: vec3<f32> = clamp(diffuse.rgb, vec3<f32>(0.1), vec3<f32>(0.9));

                var viewVector: vec3<f32> = normalize(-vPosition.xyz);
                var attenuation: f32 = abs(dot(viewVector, normalize(-vNormal)));
                var color: vec3<f32> = clampedColor * (U.ambient + attenuation * U.intensity) + pow(1.0 - attenuation, U.specularHardness) * U.specular;
                return vec4<f32>(color, diffuse.a);
            }
            
            ${commonWgsl}
        `, this.getUniformsList());
        const colorNodeParams = {
            vPosition: positionView,
            vNormal: normalView,
            uv: uv(),
        };
        // language=wgsl
        const normalsNode = wgslFn(wgsl `
            fn getNormals(vId: f32, vNormal: vec3<f32>) -> vec4<f32> {
                var U = object;
                return vec4(vNormal, vId + U.uId);
            }
        `);
        // language=wgsl
        const flagsAndCutsNode = wgslFn(wgsl `
            fn getFlagsAndCuts(vNormal: vec3<f32>, flatNormal: vec3<f32>) -> vec2<f32> {
                // TODO: clipping planes
                var gFlagsAndCuts: vec2<f32> = vec2(0.0, 0.0);               
                #if ${this.parameters.renderEdges} 
                    #if ${this.parameters.preciseEdges}
                        // dont render precise normal based edges on curved geometry                                             
                        var isFlatSurface: bool = abs(dot(vNormal, flatNormal)) > 0.9999 && !any(abs(dpdx(vNormal)) > vec3<f32>(0.001)) && !any(abs(dpdy(vNormal)) > vec3<f32>(0.001));
                        gFlagsAndCuts.g = select(
                            0.5, // render edges using depth only, to avoid artifacts on curved surfaces
                            1.0, // render edges using normals (more sensitive to normals angle) and depth
                            isFlatSurface);
                    #else
                        gFlagsAndCuts.g = 0.75; // render edges using normals and depth    
                    #endif
                #endif
                return gFlagsAndCuts;
            }
        `);
        this.outputNode = outputStruct(mainColorNode(colorNodeParams), normalsNode({ vId: attribute("id", "float"), vNormal: normalView }), flagsAndCutsNode({ vId: attribute("id", "float"), vNormal: normalView, flatNormal: normalFlat }));
        this.needsUpdate = true;
    }
    static createSettingsAwareMaterial(settingsDispatcher, renderingManager, p) {
        // TODO: renderEdges, vertexInterpolationMaterials, environmentMapUrl
        if (!p.phong)
            p.phong = settingsDispatcher.settings.darkModeMaterials ? darkModePhong : defaultPhong;
        p.outputNormalEdgeBuffer = settingsDispatcher.settings.renderEdges;
        p.vertexInterpolation = settingsDispatcher.settings.vertexInterpolationMaterials;
        p.clippingPlanes = renderingManager.clippingPlanes;
        p.preciseEdges = p.preciseEdges
            // Qualcomm Adreno don't have enough precision to render precise edges (produces artifacts)
            && !renderingManager.isAdrenoGPU;
        const material = new Web3DMeshNodeMaterial(p, renderingManager.uniforms);
        settingsDispatcher.subscribe("darkModeMaterials", () => {
            const phong = settingsDispatcher.settings.darkModeMaterials ? darkModePhong : defaultPhong;
            material.uniforms.ambient.value = phong.ambient;
            material.uniforms.intensity.value = phong.intensity;
            material.uniforms.specular.value = phong.specular;
            material.uniforms.specularHardness.value = phong.specularHardness;
        });
        return material;
    }
}
//# sourceMappingURL=Web3DMeshNodeMaterial.js.map