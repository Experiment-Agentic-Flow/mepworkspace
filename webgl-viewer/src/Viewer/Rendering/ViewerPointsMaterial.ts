import {
    Color,
    MaterialParameters,
    ShaderLib,
    Texture,
    UniformsUtils, Vector2
} from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";
import { depthPeelingFragment } from "./DepthPeelingMaterial";
import { ViewerMaterial } from "./ViewerMaterial";

// language=GLSL
const fragmentShader = `
#include <common>
#include <color_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <map_particle_pars_fragment>
#include <clipping_planes_pars_fragment>

uniform vec3 diffuse;
uniform float opacity;
${depthPeelingFragment}

varying vec4 vUv; // vec4(leftUpUV, rightDownUV)

#ifdef USE_SIZEBUFFER 
    varying vec4 vPointSize; // vec4(leftUpXY, rightDownXY) from BillboardGeometryBuilder
    varying float pSize;
#endif

void main() {
    #include <logdepthbuf_fragment>
    #include <clipping_planes_fragment>
    depthPeelingFragment();
    
	vec4 diffuseColor = vec4(diffuse, opacity);

	vec2 uv = vec2(gl_PointCoord.x * (vUv.z - vUv.x) + vUv.x, 1.0 - (gl_PointCoord.y * (vUv.w - vUv.y) + vUv.y));
    #ifdef USE_SIZEBUFFER
        vec2 realSize = vPointSize.zy - vPointSize.xw;
        uv = uv * (pSize / realSize) - ((vPointSize.xw + pSize / 2.0) / realSize);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
    #endif
	vec4 mapTexel = texture2D(map, uv);
	diffuseColor *= mapTexelToLinear(mapTexel);
	
	#include <color_fragment>
	#include <alphatest_fragment>

	gl_FragColor = diffuseColor;
    
	#include <premultiplied_alpha_fragment>
	#include <encodings_fragment>
}`;

// language=GLSL
const vertexShader = `
uniform float size;
uniform float pixelRatio;
uniform vec2 offset;
uniform vec2 viewSize;

#include <common>
#include <color_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <clipping_planes_pars_vertex>

// vec4(leftUpUV, rightDownUV)
attribute vec4 pointUv;
varying vec4 vUv;

#ifdef USE_SIZEBUFFER
    // vec4(leftUpXY, rightDownXY) from BillboardGeometryBuilder
    attribute vec4 pointSize; 
    varying vec4 vPointSize;

    varying float pSize;
#endif

void main() {
	#include <color_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
    
    gl_Position.xy += offset * vec2(viewSize.y / viewSize.x, 1.0) * gl_Position.w;

    #ifdef USE_SIZEBUFFER
        pSize = abs(max(max(-pointSize.x, -pointSize.y), max(pointSize.z, pointSize.w))) * 2.0;
        vPointSize = pointSize;
    #else
        float pSize = size; 
    #endif

    #ifdef USE_SIZEATTENUATION       
		gl_PointSize = viewSize.y * projectionMatrix[1][1] * pSize / gl_Position.w;
	#else
		gl_PointSize = pSize * pixelRatio;
    #endif    
    vUv = pointUv;

	#include <worldpos_vertex>
	#include <logdepthbuf_vertex>
    #include <clipping_planes_vertex>
}`;

export interface ViewerPointsMaterialParameters extends MaterialParameters {
    color?: Color | string | number;
    map?: Texture;
    size?: number;
    offset?: Vector2;
    sizeAttenuation?: boolean;
    useSizeBuffer?: boolean;
}

export class ViewerPointsMaterial extends ViewerMaterial {

    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isPointsMaterial(): boolean {
        // if points are attenuated - size is in world units, pixels otherwise
        const height = this.uniforms.viewSize.value.y;
        if (!this.sizeAttenuation && this.offset)
            (this.uniforms.offset.value as Vector2).copy(this.offset).multiplyScalar(window.devicePixelRatio / height);
        this.updateTransparency();
        return false;
    }

    offset: Vector2;
    sizeAttenuation: boolean;

    constructor(parameters: ViewerPointsMaterialParameters, globalUniforms: GlobalMaterialUniforms) {
        const uniforms = Object.assign(UniformsUtils.clone(ShaderLib.points.uniforms), {
            diffuse: { value: new Color(parameters.color) },
            map: { type: 't', value: parameters.map },
            offset: { value: new Vector2() },
            size: { value: parameters.size },
            opacity: { value: parameters.opacity !== undefined ? parameters.opacity : 1},
            transparent: {value: parameters.transparent !== undefined ? parameters.transparent : false}
        }, globalUniforms);

        const params = Object.assign({
            uniforms: uniforms,
            defines: { USE_MAP: !!parameters.map, USE_SIZEBUFFER: !!parameters.useSizeBuffer },
            vertexShader: vertexShader,
            fragmentShader: fragmentShader
        }, parameters);
        delete params.color;
        delete params.map;
        delete params.size;
        delete params.sizeAttenuation;
        delete params.useSizeBuffer;
        delete params.offset;

        super(params, globalUniforms);

        this.offset = parameters.offset;
        this.sizeAttenuation = parameters.sizeAttenuation;
    }
}
