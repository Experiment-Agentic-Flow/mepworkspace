import { EdgesAndSsaoRenderPass } from "../EdgesAndSsaoRenderPass.js";
import { MeshBasicNodeMaterial, wgslFn, uniform, float, vec2, mat4, uv, texture, textureLoad, outputStruct, positionView, screenSize, } from "../../Three.WebGPU.js";
export class WebGPUEdgesAndSsaoRenderPass extends EdgesAndSsaoRenderPass {
    constructor(api, renderingManager) {
        super(api, renderingManager);
    }
    init() {
        this.seedUniform = uniform(float(0)).label("seed");
        super.init();
    }
    createEdgesMaterial() {
        const material = new MeshBasicNodeMaterial();
        const uniforms = [
            uniform(vec2(this.cameraNearFar)).label("cameraNearFar"),
            uniform(vec2(this.texelSize)).label("texelSize"),
            uniform(mat4(this.api.camera.projectionMatrixInverse)).label("uProjectionInverse"),
            textureLoad(this.colorTexture).label("inputBuffer"),
            textureLoad(this.normalTexture).label("normalBuffer"),
            textureLoad(this.flagsAndCutsTexture).label("flagsAndCutsBuffer"),
            texture(this.ssaoRenderTarget.texture).label("ssaoBuffer"),
            textureLoad(this.depthTexture).label("depthBuffer"),
        ];
        const colorNode = wgslFn(edgeShader, uniforms);
        material.transparent = true;
        material.depthTest = true;
        material.depthWrite = true;
        material.premultipliedAlpha = true;
        // The presence of a depth node allows access to custom depth writing.
        // The node just returns 0 here, but we can later write our actual value into @builtin(frag_depth).
        material.depthNode = float(0);
        // We use an output struct because it will also be populated with @builtin(frag_depth), used to write depth:
        material.outputNode = outputStruct(colorNode({ vUv: uv() }));
        return material;
    }
    createSsaoMaterial(simple) {
        const material = new MeshBasicNodeMaterial();
        const uniforms = [
            this.seedUniform,
            uniform(vec2(this.texelSize)).label("texelSize"),
            uniform(mat4(this.api.camera.projectionMatrixInverse)).label("uProjectionInverse"),
            textureLoad(this.normalTexture).label("normalBuffer"),
            textureLoad(this.noiseTexture).label("noiseBuffer"),
            textureLoad(this.depthTexture).label("depthBuffer"),
        ];
        const colorNode = wgslFn(ssaoShader, uniforms);
        const colorNodeParameters = {
            vPosition: positionView,
            vUv: uv(),
            resolution: screenSize,
        };
        material.depthTest = false;
        material.depthWrite = false;
        material.colorNode = colorNode(colorNodeParameters);
        return material;
    }
    renderWithEdges(renderer, renderTarget, renderSsao, shouldRenderMaterial) {
        let shouldRenderAnything = false;
        this.renderingManager.traverseMaterials((o, m) => {
            const srm = shouldRenderMaterial(m);
            shouldRenderAnything = shouldRenderAnything || srm;
            m.visible = !!m.isWeb3DMeshNodeMaterial && srm;
        });
        if (shouldRenderAnything) { // early optimization
            renderer.setRenderTarget(this.multiRenderTarget);
            renderer.setClearAlpha(0);
            renderer.clear();
            renderer.render(this.api.scene, this.api.camera);
            this.cameraNearFar.set(this.api.camera.near, this.api.camera.far);
            this.renderSsao(renderer, renderSsao);
            this.edgesPass.render(renderer, renderTarget);
            // TODO: Include meshlines here when supported:
            this.renderingManager.traverseMaterials((o, m) => m.visible = !m.isWeb3DMeshNodeMaterial && shouldRenderMaterial(m));
            renderer.setRenderTarget(renderTarget);
            renderer.render(this.api.scene, this.api.camera);
        }
        this.renderingManager.traverseMaterials((o, m) => m.visible = true);
    }
    renderSsao(renderer, renderSsao) {
        if (!renderSsao || !this.api.settingsDispatcher.settings.ssao) {
            // TODO: Clear buffer
        }
        else {
            const simple = !this.renderingManager.fullRender && this.api.settingsDispatcher.settings.progressiveRendering &&
                performance.now() - this.renderingManager.renderer.renderStartTime > 10; // render full ssao if we have time for it
            const rt = simple ? this.ssaoSimpleRenderTarget : this.ssaoRenderTarget;
            const pass = simple ? this.ssaoSimplePass : this.ssaoPass;
            renderer.setRenderTarget(rt);
            renderer.setClearAlpha(0);
            renderer.clearColor();
            // make noise dynamic with time value change only if camera is moved
            if (!this.prevCameraMatrixWorld.equals(this.api.camera.matrixWorld)) {
                // @ts-ignore
                this.seedUniform.value = performance.now() % 100;
            }
            this.prevCameraMatrixWorld.copy(this.api.camera.matrixWorld);
            pass.render(renderer, rt);
            // TODO: Set buffer
        }
    }
}
// language=wgsl
const commonShaderFunctions = `
    // Camera relative position
    fn computePosition(coord: vec2<f32>, depthSample: f32) -> vec3<f32> {
        var U = object;
        var ndc: vec4<f32> = vec4((vec3(coord.x, 1.0 - coord.y, depthSample) - 0.5) * 2.0, 1.0);
        var clip: vec4<f32> = U.uProjectionInverse * ndc;
        return clip.xyz / clip.w;
    }
    
    // Treat background as surface with normal towards camera
    fn getNormal(normalSample: vec4<f32>) -> vec3<f32> {
        if (normalSample.x == 0.0 && normalSample.y == 0.0 && normalSample.z == 0.0) {
            return vec3(0.0, 0.0, 1.0);
        } else {
            return normalSample.xyz;
        }
    }
    
    fn getOffsetUvs(texelSize: vec2<f32>) -> array<vec2<f32>, 4> {
        var offsetUvs: array<vec2<f32>, 4>;
        offsetUvs[0] = vec2(texelSize.x, 0);
        offsetUvs[1] = vec2(-texelSize.x, 0);
        offsetUvs[2] = vec2(0, texelSize.y);
        offsetUvs[3] = vec2(0, -texelSize.y);
        return offsetUvs;
    }
    
    fn textureLoadAtUv(texture: texture_2d<f32>, uv: vec2<f32>) -> vec4<f32> {
        var coords = vec2<i32>(uv * vec2<f32>(textureDimensions(texture)));
        return textureLoad(texture, coords, 0);
    }
    
    fn depthTextureLoadAtUv(depthBuffer: texture_depth_2d, uv: vec2<f32>) -> f32 {
        var coords = vec2<i32>(uv * vec2<f32>(textureDimensions(depthBuffer)));
        return textureLoad(depthBuffer, coords, 0);
    }
`;
// language=wgsl
const edgeShader = `
    fn mainColor(vUv: vec2<f32>) -> vec4<f32> {
        var U = object;

        var correctedUv: vec2<f32> = vec2(vUv.x, 1.0 - vUv.y);
        var color: vec4<f32> = textureLoadAtUv(inputBuffer, correctedUv);
        var normalSample: vec4<f32> = textureLoadAtUv(normalBuffer, correctedUv);
        var normal: vec3<f32> = getNormal(normalSample);
        var flagsAndCutsSample = textureLoadAtUv(flagsAndCutsBuffer, correctedUv);
        var id = normalSample.a;
        var depthSample: f32 = depthTextureLoadAtUv(depthBuffer, correctedUv);
        output.depth = depthSample; // This gets written to @builtin(frag_depth)
        var isBackground: bool = depthSample == 1.0;
        depthSample = (depthSample + 1.0) * 0.5; // Depth correction for WebGPU coordinates
        var position = computePosition(correctedUv, depthSample);
        var planeConstant: f32 = -dot(position, normal);
        var isEdge: bool = false;      
        var renderEdges: bool = flagsAndCutsSample.g > 0.0 || isBackground;
        var useNormals: bool = flagsAndCutsSample.g > 0.6 || isBackground;
        var preciseEdgeLines: bool = flagsAndCutsSample.g > 0.8;
        
        var offsetUvs: array<vec2<f32>, 4> = getOffsetUvs(U.texelSize);
        
        for (var i: i32 = 0; i < 4; i++) {
            var uv: vec2<f32> = correctedUv + offsetUvs[i];
            var offsetNormalSample: vec4<f32> = textureLoadAtUv(normalBuffer, uv);
            var offsetNormal: vec3<f32> = getNormal(offsetNormalSample);
            var offsetDepth: f32 = depthTextureLoadAtUv(depthBuffer, uv);
            offsetDepth = (offsetDepth + 1.0) * 0.5; // Depth correction for WebGPU coordinates
            var offsetPosition: vec3<f32> = computePosition(uv, offsetDepth);
            var offsetFlagsAndCutsSample: vec4<f32> = textureLoadAtUv(flagsAndCutsBuffer, uv);
            var offsetId: f32 = offsetNormalSample.a;
            useNormals = useNormals || offsetFlagsAndCutsSample.g > 0.6;
            
            var normalDot: f32 = abs(dot(normal, offsetNormal));
            var depthDelta = select(abs(position.z - offsetPosition.z) * 0.01,
                distancePointToPlane(normal, planeConstant, offsetPosition),
                useNormals);
            isEdge = isEdge ||
                abs(id - offsetId) > 0.99 || // edges between touching entities 
                (useNormals && normalDot < select(0.9, 0.99995, preciseEdgeLines)) || // edges on corners
                (depthDelta > 0.002 && // edges between parallel planes on different levels
                abs(depthDelta / position.z) > 0.0005); // depth precision fix, removes noise
        }
                
        var occlusion: f32 = textureSample(ssaoBuffer, ssaoBuffer_sampler, correctedUv).r;
        color = vec4(color.rgb * (1.0 - occlusion), color.a);
        
        var fadeArtifacts: f32 = 1.0;
        if (!isBackground) {
            fadeArtifacts = clamp((0.99987 - (depthSample + 1.0) / 2.0) * 10000.0, 0.0, 1.0); // Fade long distance precision artifacs
        }
        
        var weight: f32 = 0.0;
        if (isEdge) { weight = fadeArtifacts; }
        var outputColor: vec4<f32> = mix(color, vec4(color.rgb * 0.7, max(color.a, 0.4)), weight);
        
        return outputColor;
    }
    
    fn distancePointToPlane(planeNormal: vec3<f32>, planeConstant: f32, pointPos: vec3<f32>) -> f32 {
        return abs(dot(planeNormal, pointPos) + planeConstant);
    }
    
    ${commonShaderFunctions}
`;
// language=wgsl
const ssaoShader = `
    fn mainColor(
        vPosition: vec4<f32>,
        vUv: vec2<f32>,
        resolution: vec2<f32>
    ) -> vec4<f32> {
        var U = object;

        var correctedUv: vec2<f32> = vec2(vUv.x, 1.0 - vUv.y);
        var normalSample: vec4<f32> = textureLoadAtUv(normalBuffer, correctedUv);
        var normal: vec3<f32> = getNormal(normalSample);
        var depthSample: f32 = depthTextureLoadAtUv(depthBuffer, correctedUv);
        if (depthSample == 1.0) { discard; } // background
        
        var position = computePosition(correctedUv, depthSample);
        var fragCoord = 0.5 * (vPosition.xy + 1.0) * resolution;
        const noiseBufferSize: f32 = 100;
        var coords: vec2<u32> = vec2<u32>(modf((fragCoord + vec2(U.seed)) / noiseBufferSize).fract * noiseBufferSize);
        var rand: vec2<f32> = normalize(textureLoad(noiseBuffer, coords, 0).xy);
        
        const occlusionRadius: f32 = 32.0;
        var occlusion: f32 = 0.0;
        
        var offsetCount: i32 = 4;
        var offsetUvs: array<vec2<f32>, 4> = getOffsetUvs(U.texelSize);
        
        // TODO: Simple version
        
        for (var i: i32 = 0; i < offsetCount; i++) {
            var k1: vec2<f32> = reflect(offsetUvs[i], rand);
            var k2: vec2<f32> = vec2(k1.x * SIN45 - k1.y * SIN45, k1.x * SIN45 + k1.y * SIN45);
            k1 *= occlusionRadius;
            k2 *= occlusionRadius;
            
            occlusion += getOcclusion(position, normal, correctedUv + k1);
            occlusion += getOcclusion(position, normal, correctedUv + k2 * 0.75);
            occlusion += getOcclusion(position, normal, correctedUv + k1 * 0.5);
            occlusion += getOcclusion(position, normal, correctedUv + k2 * 0.25);
        }
        
        occlusion = clamp(occlusion / f32(4 * offsetCount), 0.0, 1.0);
        return vec4(occlusion);
    }
    
    const SIN45 = 0.707107;
    
    fn getOcclusion(position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> f32 {
        const uBias: f32 = 0.04;
        const uAttenuation: vec2<f32> = vec2(1.0, 1.0);
        
        var depthSample: f32 = depthTextureLoadAtUv(depthBuffer, uv);
        var offsetPosition: vec3<f32> = computePosition(uv, depthSample);
        var positionVec: vec3<f32> = offsetPosition - position;
        var intensity: f32 = max(dot(normal, normalize(positionVec)) - uBias, 0.0);
        var attenuation: f32 = 1.0 / (uAttenuation.x + uAttenuation.y * length(positionVec));
        return intensity * attenuation;
    }
    
    ${commonShaderFunctions}
`;
//# sourceMappingURL=WebGPUEdgesAndSsaoRenderPass.js.map