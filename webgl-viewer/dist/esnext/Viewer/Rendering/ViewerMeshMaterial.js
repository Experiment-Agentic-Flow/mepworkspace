import { Color, ShaderLib, UniformsUtils, Vector2 } from "three";
import { depthPeelingFragment } from "./DepthPeelingMaterial";
import { ViewerMaterial } from "./ViewerMaterial";
// language=GLSL
const meshFragmentShader = `
    uniform vec3 diffuse;
    uniform float opacity;
    ${depthPeelingFragment}

    varying vec2 vAttenuation;

    #include <common>
    #include <color_pars_fragment>
    #include <uv_pars_fragment>
    #include <map_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    #include <clipping_planes_pars_fragment>

    void main() {
        #include <logdepthbuf_fragment>
        #include <clipping_planes_fragment>
        depthPeelingFragment();        

        #ifdef DOUBLE_SIDED
            float atten = (gl_FrontFacing) ? vAttenuation.x : vAttenuation.y;
        #else
            float atten = vAttenuation.x;
        #endif
        vec4 diffuseColor = vec4(diffuse * atten, opacity);
        
        #include <map_fragment>
        #include <color_fragment>
        #include <alphatest_fragment>

        gl_FragColor = diffuseColor;

        #include <premultiplied_alpha_fragment>
        #include <encodings_fragment>
    }
`;
// language=GLSL
const meshVertexShader = `
uniform vec2 attenuationFactors; 

varying vec2 vAttenuation;

#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <beginnormal_vertex>	
	#include <defaultnormal_vertex>
	#include <begin_vertex>	
	#include <project_vertex>		
		
	vec3 viewVector = normalize(-mvPosition.xyz);	
	vec3 normal = normalize(transformedNormal);
	vAttenuation.x = dot(viewVector, normal);	 
	#ifdef DOUBLE_SIDED
	    vAttenuation.y = dot(viewVector, -normal);
	#endif
	vAttenuation = clamp(vAttenuation * attenuationFactors.x + attenuationFactors.y, 0.0, 2.0);
	
	#include <logdepthbuf_vertex>	
	#include <clipping_planes_vertex>
}    
`;
export class ViewerMeshMaterial extends ViewerMaterial {
    constructor(parameters, globalUniforms) {
        let hasTexture = false;
        const uniforms = Object.assign(UniformsUtils.clone(ShaderLib.basic.uniforms), {
            diffuse: { value: new Color(parameters.color) },
            opacity: { value: parameters.opacity !== undefined ? parameters.opacity : 1 },
            transparent: { value: parameters.transparent !== undefined ? parameters.transparent : false },
            map: { type: 't', value: parameters.map },
            attenuationFactors: { value: parameters.attenuationFactors || new Vector2(0.5, 0.6) }
        }, globalUniforms || {});
        if (parameters.map)
            hasTexture = true;
        const params = Object.assign({
            uniforms: uniforms,
            defines: { USE_MAP: !!parameters.map, USE_UV: !!parameters.map },
            vertexShader: meshVertexShader,
            fragmentShader: meshFragmentShader
        }, parameters);
        const isDoubleGeometryPart = params.isDoubleGeometryPart;
        delete params.isDoubleGeometryPart;
        delete params.color;
        delete params.map;
        delete params.attenuationFactors;
        super(params, globalUniforms);
        this.isViewerMeshMaterial = true;
        this.originalSide = params.side;
        this.hasTexture = hasTexture;
        this.isDoubleGeometryPart = isDoubleGeometryPart;
    }
    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isPointsMaterial() {
        this.updateTransparency();
        return false;
    }
    setSidedness(side, ignoreTextured) {
        if (!this.isDoubleGeometryPart && (!this.hasTexture || !ignoreTextured)) {
            this.side = side;
            this.needsUpdate = true;
        }
    }
    restoreOriginalSidedness() {
        if (!this.isDoubleGeometryPart) {
            this.side = this.originalSide;
            this.needsUpdate = true;
        }
    }
    static createSettingsAwareMaterial(settings, p, globalUniforms) {
        p.attenuationFactors = new Vector2(settings.materialAttenuation.mul, settings.materialAttenuation.add);
        const material = new ViewerMeshMaterial(p, globalUniforms);
        settings.materialAttenuationSubject.subscribe(() => material.uniforms.attenuationFactors.value = new Vector2(settings.materialAttenuation.mul, settings.materialAttenuation.add));
        return material;
    }
}
//# sourceMappingURL=ViewerMeshMaterial.js.map