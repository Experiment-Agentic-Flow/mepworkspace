import {Color, ShaderLib, ShaderMaterialParameters, Texture, UniformsUtils, Side, DoubleSide, ShaderChunk} from "three";
import {GlobalMaterialUniforms, RenderingManager} from "./RenderingManager";
import { WVMaterial } from "./WVMaterial";
import {WVCamera} from "./WVCamera";
import {Settings} from "../common";
import {SettingsDispatcher} from "../SettingsDispatcher";


// replacing threejs version to calculate planeDistance
ShaderChunk.clipping_planes_fragment = `
#if NUM_CLIPPING_PLANES > 0
    float planeDistance = 1.0;
	vec4 plane;
	float dist;
	#pragma unroll_loop_start
	for (int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		dist = plane.w - dot( vClipPosition, plane.xyz );
		planeDistance = min(planeDistance, dist); 
		if ( dist < 0.0 ) discard;
	}
	#pragma unroll_loop_end

	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			dist = plane.w - dot( vClipPosition, plane.xyz );
			planeDistance = min(planeDistance, dist);
			clipped = ( dist < 0.0 ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif
`;

// language=GLSL
const meshFragmentShader = `
    #include <common>
    #include <dithering_pars_fragment>
    #include <color_pars_fragment>
    #include <uv_pars_fragment>
    #include <map_pars_fragment>
    #include <clipping_planes_pars_fragment>
    #include <depth_peeling_pars_fragment>
    
    uniform vec3 diffuse;
    uniform float opacity;
    varying vec3 vNormal;
    
    vec3 getNormal() {
       return normalize(gl_FrontFacing ? vNormal : -vNormal);
    } 
    
    #ifdef USE_ENVMAP
        uniform float metalness;
        uniform float roughness;
        varying vec3 vPosition;

        #include <bsdfs>
        #include <cube_uv_reflection_fragment>
        #include <envmap_common_pars_fragment>
        #include <lights_physical_pars_fragment>     
        
        void calculateColor(inout vec4 diffuseColor) {
            vec3 normal = getNormal();
            vec3 viewDir = isOrthographic ? vec3(0, 0, 1) : normalize(-vPosition);

            vec3 dxy = max( abs( dFdx( normal ) ), abs( dFdy( normal ) ) );
            float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );

            float specularRoughness = max(roughness, 0.0525);// 0.0525 corresponds to the base mip of a 256 cubemap.
            specularRoughness += geometryRoughness;
            specularRoughness = min(specularRoughness, 1.0);

            vec3 specularColor = mix(vec3(0.04), diffuseColor.rgb, metalness);

            vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
            vec3 irradiance =  PI * textureCubeUV(envMap, vec3(worldNormal.x, worldNormal.z, -worldNormal.y), 1.0).rgb;

            vec3 reflectVec = reflect(-viewDir, normal);
            reflectVec = normalize(mix(reflectVec, normal, specularRoughness * specularRoughness));
            reflectVec = inverseTransformDirection(reflectVec, viewMatrix);
            vec3 radiance =  textureCubeUV(envMap, vec3(reflectVec.x, reflectVec.z, -reflectVec.y), roughness).rgb;

            vec3 singleScattering = vec3(0.0);
            vec3 multiScattering = vec3(0.0);
            vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
            
            computeMultiscattering(normal, viewDir, specularColor, 1.5, specularRoughness, singleScattering, multiScattering);
            vec3 diffuse = diffuseColor.rgb * (1.0 - metalness) * (1.0 - (singleScattering + multiScattering));

            vec3 indirectSpecular = radiance * singleScattering;
            indirectSpecular += multiScattering * cosineWeightedIrradiance;

            vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;

            diffuseColor.rgb = indirectDiffuse + indirectSpecular;
        }
    #elif defined(VERTEX_INTERPOLATION)
        varying float vAttenuation;
        
        void calculateColor(inout vec4 diffuseColor) {
            diffuseColor.rgb = diffuseColor.rgb * vAttenuation;
        }
    #else
        uniform float ambient;
        uniform float intensity;
        uniform float specular;
        uniform float specularHardness;
        varying vec3 vPosition;
        
        void calculateColor(inout vec4 diffuseColor) {
            // Clamp color to avoid loosing details in absolute black and white color values 
            diffuseColor.rgb = clamp(diffuseColor.rgb, vec3(0.1), vec3(0.9));

            vec3 viewVector = isOrthographic ? vec3(0, 0, 1) : normalize(-vPosition.xyz);
            float attenuation = abs(dot(viewVector, getNormal()));
            diffuseColor.rgb = diffuseColor.rgb * (ambient + attenuation * intensity) + pow(1.0 - attenuation, specularHardness) * specular;
        }
    #endif

    #ifdef OUT_NORMAL_EDGE_BUFFER                
        layout(location = 1) out vec4 gNormal;
        layout(location = 2) out vec4 gIdAndCuts;
        varying float vId;
    #endif

    void main() {
        #include <clipping_planes_fragment>
        #include <depth_peeling_fragment>
        
        vec4 diffuseColor = vec4(diffuse, opacity);
        #ifdef USE_MAP
            diffuseColor *= texture2D(map, vUv);
        #endif
        #include <color_fragment>
        if (diffuseColor.a <= 0.0)
            discard; // better edge lines for transparent textures
        
        calculateColor(diffuseColor);
        gl_FragColor = diffuseColor;
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        #include <dithering_fragment>
        
        #ifdef OUT_NORMAL_EDGE_BUFFER
            // avoid blending
            gNormal = vec4(getNormal(), 1.0);         
            gIdAndCuts = vec4(vId, 0.0, 0.0, 1.0);
            #if NUM_CLIPPING_PLANES > 0         
                if (!gl_FrontFacing) gIdAndCuts.g = 1.0; // geometry backside
                gIdAndCuts.b = 1.0 - clamp(planeDistance / length(vClipPosition) * 100.0, 0.0, 1.0); // cut edge intensity factor
            #endif
        #endif
    }
`;

// language=GLSL
const meshVertexShader = `
    #if defined(VERTEX_INTERPOLATION)
        uniform float ambient;
        uniform float intensity;
        varying float vAttenuation;
    #else
        varying vec3 vPosition;
    #endif
        
    #if defined(OUT_NORMAL_EDGE_BUFFER)
        varying float vId;
        attribute float id;
    #endif

    varying vec3 vNormal;

    #include <common>
    #include <uv_pars_vertex>
    #include <color_pars_vertex>
    #include <clipping_planes_pars_vertex>

    void main() {
        #include <uv_vertex>
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        #include <worldpos_vertex>
        
        #if defined(VERTEX_INTERPOLATION)
            vec3 normal = normalize(transformedNormal);
            vec3 viewDir = vec3(viewMatrix[1][3], viewMatrix[2][3], viewMatrix[3][3]);
            vAttenuation = abs(dot(viewDir, normal));
            vAttenuation = clamp(vAttenuation * intensity + ambient, 0.0, 2.0);
        #else
            vPosition = mvPosition.xyz;
        #endif
            
        #if defined(OUT_NORMAL_EDGE_BUFFER)
            vId = id;
        #endif

        vNormal = transformedNormal;
            
        #include <clipping_planes_vertex>
    }
`;

export interface WVMeshMaterialParameters extends ShaderMaterialParameters {
    color: Color | string | number;
    map?: Texture;
    phong?: PhongSetting;
    physical?: PhysicalSetting; // requires globalUniforms.envMap
    isDoubleGeometryPart?: boolean;
    outputNormalEdgeBuffer?: boolean;
    vertexInterpolation?: boolean;
    instancing?: boolean;
}

export interface PhongSetting {
    ambient: number;
    intensity: number;
    specular: number;
    specularHardness: number;
}
export interface PhysicalSetting {
    metalness: number;
    roughness: number;
}

const defaultPhong = {ambient: 0.55, intensity: 0.5, specular: 0.8, specularHardness: 8} as PhongSetting;
const darkModePhong = {ambient: 1.1, intensity: -0.6, specular: 0.73, specularHardness: 10} as PhongSetting;

export class WVMeshMaterial extends WVMaterial {
    readonly isWVMeshMaterial: boolean;

    private readonly isDoubleGeometryPart: boolean;
    private readonly hasTexture: boolean;
    private readonly originalSide: Side;

    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isPointsMaterial(): boolean {
        this.updateTransparency();
        return false;
    }

    get envMap(): Texture {
        return this.uniforms.envMap.value;
    }

    enableCuts(): void {
        if (this.side !== DoubleSide && !this.isDoubleGeometryPart) {
            this.side = DoubleSide;
            this.needsUpdate = true;
        }
    }

    disableCuts(): void {
        if (!this.isDoubleGeometryPart) {
            this.side = this.originalSide;
            this.needsUpdate = true;
        }
    }

    set outputNormalEdgeBuffer(value: boolean) {
        this.defines.OUT_NORMAL_EDGE_BUFFER = value;
        this.needsUpdate = true;
    }

    get vertexInterpolation(): boolean {
        return !!this.defines.VERTEX_INTERPOLATION;
    }

    set vertexInterpolation(value: boolean) {
        this.defines.VERTEX_INTERPOLATION = value;
        this.dithering = !value;
        this.needsUpdate = true;
    }

    constructor(parameters: WVMeshMaterialParameters, globalUniforms?: GlobalMaterialUniforms) {
        let hasTexture = false;
        const uniforms = Object.assign(UniformsUtils.clone(ShaderLib.basic.uniforms), {
            diffuse: { value: new Color(parameters.color) },
            opacity: { value: parameters.opacity !== undefined ? parameters.opacity : 1},
            transparent: {value: Number(parameters.transparent !== undefined ? parameters.transparent : false)},
            map: { type: 't', value: parameters.map },
            ambient: {value: parameters.phong.ambient},
            intensity: {value: parameters.phong.intensity},
            specular: {value: parameters.phong.specular},
            specularHardness: {value: parameters.phong.specularHardness},
            metalness: {value: parameters.physical ? parameters.physical.metalness : 0},
            roughness: {value: parameters.physical ? parameters.physical.roughness : 0},
        }, globalUniforms || {peelingDepthTexture: {value: null}});
        if (parameters.map) hasTexture = true;

        const params = Object.assign({
            uniforms: uniforms,
            defines: {
                USE_MAP: !!parameters.map,
                USE_UV: !!parameters.map,
                OUT_NORMAL_EDGE_BUFFER: !!parameters.outputNormalEdgeBuffer,
                VERTEX_INTERPOLATION: !!parameters.vertexInterpolation,
                USE_INSTANCING: !!parameters.instancing
            },
            vertexShader: meshVertexShader,
            fragmentShader: meshFragmentShader
        }, parameters);
        const isDoubleGeometryPart = params.isDoubleGeometryPart;
        delete params.isDoubleGeometryPart;
        delete params.color;
        delete params.map;
        delete params.phong;
        delete params.physical;
        delete params.outputNormalEdgeBuffer;
        delete params.vertexInterpolation;
        delete params.instancing;

        super(params, globalUniforms);
        this.isWVMeshMaterial = true;

        this.dithering = !parameters.vertexInterpolation;
        this.originalSide = params.side;
        this.hasTexture = hasTexture;
        this.isDoubleGeometryPart = isDoubleGeometryPart;
    }

    static createSettingsAwareMaterial(settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager, camera: WVCamera, p: WVMeshMaterialParameters): WVMeshMaterial {
        if (!p.phong) p.phong = settingsDispatcher.settings.darkModeMaterials ? darkModePhong : defaultPhong;
        p.outputNormalEdgeBuffer = settingsDispatcher.settings.renderEdges && renderingManager.isWebgl2();
        p.vertexInterpolation = settingsDispatcher.settings.vertexInterpolationMaterials;
        const material = new WVMeshMaterial(p, renderingManager.uniforms);
        settingsDispatcher.subscribe("darkModeMaterials", () => {
            const phong = settingsDispatcher.settings.darkModeMaterials ? darkModePhong : defaultPhong;
            material.uniforms.ambient.value = phong.ambient;
            material.uniforms.intensity.value = phong.intensity;
            material.uniforms.specular.value = phong.specular;
            material.uniforms.specularHardness.value = phong.specularHardness;
        });
        settingsDispatcher.subscribe("renderEdges", () => material.outputNormalEdgeBuffer = settingsDispatcher.settings.renderEdges && renderingManager.isWebgl2());
        settingsDispatcher.subscribe("vertexInterpolationMaterials", () => material.vertexInterpolation = settingsDispatcher.settings.vertexInterpolationMaterials);
        settingsDispatcher.subscribe("environmentMapUrl", () => material.uniforms.envMap = renderingManager.uniforms.envMap);
        return material;
    }
}
