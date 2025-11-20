import { Color, UniformsLib, UniformsUtils, Vector2 } from "three";
import { Web3DMaterial } from "./Web3DMaterial.js";
// language=GLSL
const vertexShader = `
		#include <common>
		#include <color_pars_vertex>
		#include <clipping_planes_pars_vertex>
		uniform float linewidth;
		uniform vec2 resolution;
		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;
        #ifdef USE_COLOR
		    attribute vec3 instanceColorStart;
		    attribute vec3 instanceColorEnd;
        #endif
        #ifdef VISIBILITY_ATTRIBUTE
            attribute float visibilityMask;
        #endif
		#ifdef WIDTH_WORLD_UNITS
			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;
            #if NUM_DASHES > 1
				varying vec2 vUv;
                attribute float instanceDistanceStart;
                attribute float instanceDistanceEnd;
                varying float vLineDistance;
			#endif
		#else
            varying vec2 vUv;
            #if NUM_DASHES > 1
                #ifndef DASH_WORLD_UNITS
                    out vec4 segStartPos;
                    out vec4 vertexPos;
                #else
                    attribute float instanceDistanceStart;
                    attribute float instanceDistanceEnd;
                    varying float vLineDistance;
                #endif
            #endif
		#endif
		void trimSegment( const in vec4 start, inout vec4 end ) {
			// trim end segment so it terminates between the camera plane and the near plane
			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;
			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );
			end.xyz = mix( start.xyz, end.xyz, alpha );
		}
		void main() {
            #ifdef VISIBILITY_ATTRIBUTE
                if (visibilityMask == 0.0) {
                    gl_Position = vec4(0,0,1,1); // Cull segment
                    return;
                }
            #endif
            #ifdef USE_COLOR
				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;
			#endif
            #if NUM_DASHES > 1
                vUv = uv;
                #ifdef WIDTH_WORLD_UNITS 
				    vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;
                #else
                     #ifdef DASH_WORLD_UNITS
                         vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;
                     #endif
                #endif
            #endif
			float aspect = resolution.x / resolution.y;
			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );
			#ifdef WIDTH_WORLD_UNITS
				worldStart = start.xyz;
				worldEnd = end.xyz;
			#else
				vUv = uv;
			#endif
			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley
			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column
			if ( perspective ) {
				if ( start.z < 0.0 && end.z >= 0.0 ) {
					trimSegment( start, end );
				} else if ( end.z < 0.0 && start.z >= 0.0 ) {
					trimSegment( end, start );
				}
			}
			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

            #if !defined(DASH_WORLD_UNITS) && !defined(WIDTH_WORLD_UNITS)
               clipStart = projectionMatrix * end;
               clipEnd = projectionMatrix * start;
            #endif
			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;
			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;
			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );
			#ifdef WIDTH_WORLD_UNITS
				// get the offset direction as perpendicular to the view vector
				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 offset;
				if ( position.y < 0.5 ) {
					offset = normalize( cross( start.xyz, worldDir ) );
				} else {
					offset = normalize( cross( end.xyz, worldDir ) );
				}
				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;
				float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );
				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#if NUM_DASHES < 2
					// extend the line bounds to encompass  endcaps
					start.xyz += - worldDir * linewidth * 0.5;
					end.xyz += worldDir * linewidth * 0.5;
					// shift the position of the quad so it hugs the forward edge of the line
					offset.xy -= dir * forwardOffset;
					offset.z += 0.5;
				#endif
				// endcaps
				if ( position.y > 1.0 || position.y < 0.0 ) {
					offset.xy += dir * 2.0 * forwardOffset;
				}
				// adjust for linewidth
				offset *= linewidth * 0.5;
				// set the world position
				worldPos = ( position.y < 0.5 ) ? start : end;
				worldPos.xyz += offset;
				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;
				// shift the depth of the projected points so the line
				// segements overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;
			#else
				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;
				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;
				// endcaps
				if ( position.y < 0.0 ) {
					offset.xy += - dir;
				} else if ( position.y > 1.0 ) {
					offset.xy += dir;
				}
				// adjust for linewidth
				offset *= linewidth;
				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;
				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;
				// back to clip space
				offset *= clip.w;
				clip.xy += offset.xy;

                #ifndef DASH_WORLD_UNITS
                    vec4 clip_screen_units = ( position.y < 0.5 ) ? clipStart : clipEnd;
                    offset /= 3.0;
                    clip_screen_units.xy += offset.xy;
                #endif
                #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)
                    segStartPos = clipEnd;
                    vertexPos = clip_screen_units;
                #endif
			#endif
			gl_Position = clip;
			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation
			#include <clipping_planes_vertex>
		}
`;
// language=GLSL
const fragmentShader = `
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;
        uniform vec2 resolution;
        varying float vLineDistance;
		#ifdef WIDTH_WORLD_UNITS
			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;
            #if NUM_DASHES > 1
				varying vec2 vUv;
			#endif
		#else
			varying vec2 vUv;
            #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)
                in vec4 segStartPos;
                in vec4 vertexPos;
            #endif
		#endif
		#include <common>
		#include <color_pars_fragment>
		#include <clipping_planes_pars_fragment>
        
		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {
			float mua;
			float mub;
			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;
			vec3 p21 = p2 - p1;
			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );
			float denom = d2121 * d4343 - d4321 * d4321;
			float numer = d1343 * d4321 - d1321 * d4343;
			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );
			return vec2( mua, mub );
		}

        #if NUM_DASHES > 1
            uniform float dashes[NUM_DASHES];
            uniform float totalDashLength;
            
            void discardPixelsOfDashedLines(float distance) {
                float modDash = mod(distance, totalDashLength);
                float gapEnd = 0.0;
                for (int j = 0; j < NUM_DASHES; j++) {
                    float gapStart = gapEnd;
                    gapEnd += dashes[j];
                    if (j % 2 == 1 && modDash > gapStart && modDash < gapEnd)
                        discard;
                }
            }
        #endif
		
		#ifdef OUT_NORMAL_EDGE_BUFFER       
		    layout(location = 1) out vec4 gNormal;
            layout(location = 2) out vec4 gFlagsAndCuts;
        #endif
		
		void main() {
			#include <clipping_planes_fragment>
			#if NUM_DASHES > 1
				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps
            #endif
			float alpha = opacity;
			#ifdef WIDTH_WORLD_UNITS
				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );
				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

                #if NUM_DASHES > 1
                    discardPixelsOfDashedLines( vLineDistance );
                #else
					#ifdef USE_ALPHA_TO_COVERAGE
						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );
					#else
						if ( norm > 0.5 ) {
							discard;
						}
					#endif
				#endif
			#else
                #if NUM_DASHES > 1
                    #ifndef DASH_WORLD_UNITS
                        vec2  dir  = (vertexPos.xy / vertexPos.w - segStartPos.xy / segStartPos.w) * resolution * 0.5;
                        float dist = length(dir);
                        discardPixelsOfDashedLines(dist);
                    #else
                        discardPixelsOfDashedLines(vLineDistance);
                    #endif            
                #endif
				#ifdef USE_ALPHA_TO_COVERAGE
					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );
					if ( abs( vUv.y ) > 1.0 ) {
						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );
					}
				#else
					if ( abs( vUv.y ) > 1.0 ) {
						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;
						if ( len2 > 1.0 ) discard;
					}
				#endif
			#endif
			vec4 diffuseColor = vec4( diffuse, alpha );
			#include <color_fragment>
			gl_FragColor = vec4( diffuseColor.rgb, alpha );
			#include <tonemapping_fragment>
			#include <colorspace_fragment>
            
            #ifdef OUT_NORMAL_EDGE_BUFFER   
                gNormal = vec4(0.0);      
                gFlagsAndCuts = vec4(0.0);
			    #if NUM_CLIPPING_PLANES > 0
                    gFlagsAndCuts.r = 1.0 - clamp(planeDistance / length(vClipPosition) * 200.0, 0.0, 1.0); 
                #endif
            #endif
		}
`;
export class Web3DLineMaterial extends Web3DMaterial {
    isLineMaterial = true;
    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isLineBasicMaterial() {
        this.updateTransparency();
        return false;
    }
    _parameters;
    constructor(parameters, globalUniforms) {
        super({
            uniforms: UniformsUtils.merge([
                UniformsLib.common,
                {
                    diffuse: { value: new Color(parameters.color) },
                    opacity: { value: parameters.opacity ?? 1 },
                    transparent: { value: parameters.transparent ?? false },
                    linewidth: { value: 1 },
                    resolution: { value: new Vector2(1, 1) },
                    dashes: { value: undefined },
                    totalDashLength: { value: undefined },
                }
            ]),
            defines: {
                OUT_NORMAL_EDGE_BUFFER: !!parameters.outputNormalEdgeBuffer,
                NUM_DASHES: 0, // Default to solid line, for valid dashes definition, value will be bigger than 1
                DASH_WORLD_UNITS: true,
                WIDTH_WORLD_UNITS: false
            },
            transparent: parameters.transparent ?? false,
            vertexShader: vertexShader,
            fragmentShader: fragmentShader
        }, globalUniforms);
        this._parameters = parameters;
        const p = Object.assign({}, parameters);
        delete p.color;
        delete p.transparent;
        this.setValues(p);
    }
    get hasVisibilityAttribute() {
        return !!this.defines.VISIBILITY_ATTRIBUTE;
    }
    set hasVisibilityAttribute(value) {
        if (this.hasVisibilityAttribute !== value) {
            this.defines.VISIBILITY_ATTRIBUTE = value;
            this.needsUpdate = true;
        }
    }
    set outputNormalEdgeBuffer(value) {
        this.defines.OUT_NORMAL_EDGE_BUFFER = value;
        this.needsUpdate = true;
    }
    get outputNormalEdgeBuffer() {
        return !!this.defines.OUT_NORMAL_EDGE_BUFFER;
    }
    get widthWorldUnits() {
        return !!this.defines.WIDTH_WORLD_UNITS;
    }
    set widthWorldUnits(value) {
        this.defines.WIDTH_WORLD_UNITS = value;
        this.needsUpdate = true;
    }
    get dashWorldUnits() {
        return !!this.defines.DASH_WORLD_UNITS;
    }
    set dashWorldUnits(value) {
        this.defines.DASH_WORLD_UNITS = value;
        this.needsUpdate = true;
    }
    // @ts-ignore
    get linewidth() {
        return this.uniforms.linewidth.value;
    }
    set linewidth(value) {
        if (this.uniforms && this.uniforms.linewidth)
            this.uniforms.linewidth.value = value;
    }
    get dashed() {
        return this.dashes && this.dashes.length > 1;
    }
    get dashes() {
        return this.uniforms.dashes.value;
    }
    set dashes(value) {
        this.uniforms.dashes.value = value;
        if (value && value.length)
            this.defines.NUM_DASHES = value.length;
        else
            this.defines.NUM_DASHES = 1;
        this.uniforms.totalDashLength.value = value.reduce((sum, value) => sum + value, 0);
        this.needsUpdate = true;
    }
    // @ts-ignore
    get opacity() {
        return this.uniforms.opacity.value;
    }
    set opacity(value) {
        if (this.uniforms)
            this.uniforms.opacity.value = value;
    }
    get resolution() {
        return this.uniforms.resolution.value;
    }
    set resolution(value) {
        this.uniforms.resolution.value.copy(value);
    }
    // @ts-ignore
    get alphaToCoverage() {
        return Boolean('USE_ALPHA_TO_COVERAGE' in this.defines);
    }
    set alphaToCoverage(value) {
        if (!this.defines)
            return;
        if (Boolean(value) !== Boolean('USE_ALPHA_TO_COVERAGE' in this.defines)) {
            this.needsUpdate = true;
        }
        if (value === true) {
            this.defines.USE_ALPHA_TO_COVERAGE = '';
        }
        else {
            delete this.defines.USE_ALPHA_TO_COVERAGE;
        }
    }
    clone() {
        const m = new Web3DLineMaterial(this._parameters, this._globalUniforms);
        return m;
    }
}
//# sourceMappingURL=Web3DLineMaterial.js.map