import {GlobalMaterialUniforms} from "./RenderingManager";
import {
    Color,
    LineDashedMaterialParameters,
    ShaderLib,
    UniformsUtils
} from "three";
import {WVMaterial} from "./WVMaterial";

// language=GLSL
const fragmentShader = `
uniform vec3 diffuse;
uniform float opacity;

uniform float dashSize;
uniform float totalSize;

varying float vLineDistance;

#include <common>
#include <color_pars_fragment>
#include <clipping_planes_pars_fragment>
#include <depth_peeling_pars_fragment>

void main() {
	#include <clipping_planes_fragment>
    #include <depth_peeling_fragment>

	if (mod(vLineDistance, totalSize) > dashSize)
		discard;

    // 0.5 is added to compensate for multiple transparent instances are drown, check ThickLine.ts 
    // TODO: use instanceCount to to calculate opacity factor 
	gl_FragColor = vec4(diffuse, opacity * 0.5);

    #include <tonemapping_fragment>
    #include <encodings_fragment>
}
`;

// language=GLSL
const vertexShader = `
uniform float scale;
uniform vec2 viewSize;
uniform float pixelRatio;
attribute float lineDistance;
attribute vec2 screenOffset;

varying float vLineDistance;

#include <common>
#include <color_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {
	vLineDistance = scale * lineDistance;

	#include <color_vertex>
	#include <begin_vertex>

    vec4 mvPosition = vec4( transformed, 1.0 );
    mvPosition = modelViewMatrix * mvPosition;

    vec4 clip = projectionMatrix * mvPosition;
    gl_Position = vec4(clip.xyz + vec3(clip.w * screenOffset / viewSize * pixelRatio, 0.0), clip.w);
    
	#include <clipping_planes_vertex>
}
`;

export class WVLineMaterial extends WVMaterial {
    scale: number;
    dashSize: number;
    gapSize: number;

    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isLineBasicMaterial(): any {
        this.updateTransparency();
        return false;
    }

    constructor(parameters: LineDashedMaterialParameters, globalUniforms: GlobalMaterialUniforms) {
        const uniforms = Object.assign(UniformsUtils.clone(ShaderLib.dashed.uniforms), {
            diffuse: { value: new Color(parameters.color) },
            opacity: { value: parameters.opacity !== undefined ? parameters.opacity : 1},
            transparent: {value: parameters.transparent !== undefined ? parameters.transparent : false}
        }, globalUniforms);

        const params = Object.assign({
            uniforms: uniforms,
            vertexShader: vertexShader,
            fragmentShader: fragmentShader
        }, parameters);
        delete params.color;
        delete params.dashSize;
        delete params.gapSize;
        delete params.scale;

        super(params, globalUniforms);

        this.scale = parameters.scale;
        this.dashSize = parameters.dashSize;
        this.gapSize = parameters.gapSize;
    }
}
