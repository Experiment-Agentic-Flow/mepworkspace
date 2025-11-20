import { Color, DoubleSide, RedFormat, ShaderLib, UniformsUtils, Vector2 } from "three";
import { Web3DMaterial } from "./Web3DMaterial.js";
// language=GLSL
const vertexShader = `
    uniform float size;
    uniform float pixelRatio;
    uniform vec2 offset;
    uniform vec2 viewSize;

    attribute vec3 instancePosition;

    #ifdef USE_COLOR
        varying vec3 vColor;
    #endif
    #ifdef USE_POINTUV
        attribute vec4 pointUv;
    #else
        vec4 pointUv = vec4(0.0, 0.0, 1.0, 1.0);
    #endif
    #ifdef USE_SIZEBUFFER
        attribute vec4 pointSize;
    #endif
    #ifdef USE_ROTATIONBUFFER
        attribute float rotation;
    #endif
    
    varying vec2 vUv;

    #include <common>
    #include <clipping_planes_pars_vertex>

    vec2 getVertexValue(vec4 pointValue, int index) {
        if (index == 0)         return vec2(pointValue.z, pointValue.w);
        else if (index == 1)    return vec2(pointValue.z, pointValue.y);
        else if (index == 2)    return vec2(pointValue.x, pointValue.y);
        else                    return vec2(pointValue.x, pointValue.w);
    }
    
    mat4 getLookAtMatrix(vec3 eye, vec3 target, vec3 up) {
        vec3 zAxis = normalize(eye - target);
        vec3 xAxis = normalize(cross(up, zAxis));
        vec3 yAxis = normalize(cross(zAxis, xAxis));
        
        return mat4(
            vec4(xAxis, 0.0),
            vec4(yAxis, 0.0),
            vec4(zAxis, 0.0),
            vec4(0.0, 0.0, 0.0, 1.0)
        );
    }

    void main() {

        /*
         * (-1,1)   2---1  (1,1)
         *          | \ |
         * (-1,-1)  3---0  (1,-1)
         */
        int localIndex = gl_VertexID % 6;
        if (localIndex == 3) localIndex = 0;
        if (localIndex == 4) localIndex = 2;
        if (localIndex == 5) localIndex = 3;
        
        #ifdef USE_COLOR
            vColor = color;
        #endif
        
        #ifdef USE_SIZEBUFFER
            vec2 vertexOffset = 2.0 * getVertexValue(pointSize, localIndex);
            vertexOffset = vec2(vertexOffset.x, -vertexOffset.y);
        #else
            vec2 vertexOffset = position.xy * size;
        #endif

        #ifdef USE_ROTATIONBUFFER
            vec2 rot = vec2(cos(rotation), sin(rotation));
            mat2 rotationMatrix = mat2(rot.x, -rot.y, rot.y, rot.x);
            vertexOffset = rotationMatrix * vertexOffset;
        #endif

        #ifndef XR_ENABLED
            vec4 mvPosition = modelViewMatrix * vec4(instancePosition, 1.0);
            vec4 pointPos = projectionMatrix * mvPosition;
        
            #ifdef USE_SIZEATTENUATION
                vertexOffset *= vec2(viewSize.y / viewSize.x, 1.0) * projectionMatrix[1][1];
            #else
                vertexOffset *= pixelRatio / viewSize;
                pointPos /= pointPos.w;
        
                // Make screen position pixel perfect
                vec2 screenPos = 0.5 * (pointPos.xy + 1.0) * viewSize;
                // Round to the nearest pixel center
                screenPos = round(screenPos);
                // Convert back to clip space
                pointPos.xy = (screenPos / viewSize) * 2.0 - 1.0;
            #endif

            pointPos.xy += offset * pointPos.w + vertexOffset;
            gl_Position = pointPos;
        #else
            /**
             * In XR, screen space is perceived differently. It makes more sense to define billboards as positioned and
             * oriented in world-space, but facing the camera while respecting the up direction (no roll).
             */

            vec4 instanceWorldPosition = modelMatrix * vec4(instancePosition, 1.0);
            instanceWorldPosition /= instanceWorldPosition.w;
    
            #ifdef USE_SIZEATTENUATION
                // Vertex offset is already in world space, no need to do anything further.
            #else
                float fov = atan(1.0 / projectionMatrix[1][1]) * 2.0;
                float r = distance(instanceWorldPosition.xyz, cameraPosition);
                vec2 viewRatio = vertexOffset / viewSize;
                vec2 worldOffsetSize = fov * r * viewRatio;
    
                // Find the world-space billboard size that will yield our desired screen-space size:
                vertexOffset = 0.5 * worldOffsetSize * pixelRatio * vec2(viewSize.x / viewSize.y, 1.0);
            #endif

            mat4 lookAtMatrix = getLookAtMatrix(cameraPosition, instanceWorldPosition.xyz, vec3(0.0, 0.0, 1.0));
            vec4 worldOffset = lookAtMatrix * vec4(vertexOffset.x, vertexOffset.y, 0.0, 1.0);
            vec4 vertexWorldPos = instanceWorldPosition + vec4(worldOffset.xyz, 0.0);
            vec4 vertexPos = projectionMatrix * viewMatrix * vertexWorldPos;
            vertexPos /= vertexPos.w;
            
            gl_Position = vertexPos;
        #endif
        
        vUv = getVertexValue(pointUv, localIndex);
        vUv = vec2(vUv.x, 1.0 - vUv.y); // Correction

        #include <clipping_planes_vertex>
    }
`;
// language=GLSL
const fragmentShader = `
    #include <clipping_planes_pars_fragment>
    #include <depth_peeling_pars_fragment>

    uniform vec3 diffuse;
    uniform float opacity;
    uniform sampler2D map;

    #ifdef USE_COLOR
        varying vec3 vColor;
    #endif
    
    varying vec2 vUv;
    
    void main() {
        #include <clipping_planes_fragment>
        #include <depth_peeling_fragment>

        vec4 diffuseColor = vec4(diffuse, opacity);
        #ifdef USE_COLOR
            diffuseColor.rgb *= vColor;
        #endif
        
        #ifdef USE_MAP
            vec4 mapTexel = texture2D(map, vUv);
            #ifdef RED_FORMAT
                mapTexel = vec4(vec3(1.0), mapTexel.r);
            #endif
            diffuseColor *= mapTexel;
        #endif
        
        if (diffuseColor.a <= 0.0)
            discard; // better selection effect

        gl_FragColor = diffuseColor;
    }
`;
export class Web3DMeshPointsMaterial extends Web3DMaterial {
    // Called by WebGLRenderer.setProgram to refresh material before rendering
    get isPointsMaterial() {
        // if points are attenuated - size is in world units, pixels otherwise
        if (!this.sizeAttenuation && this.offset) {
            const height = this.uniforms.viewSize.value.y;
            this.uniforms.offset.value
                .copy(this.offset)
                .multiplyScalar(window.devicePixelRatio / height);
        }
        else if (this.offset) {
            if (this._parameters.map.image)
                this.uniforms.offset.value.copy(this.offset);
        }
        if (!!this._globalUniforms.xrEnabled !== this.xrEnabled)
            this.xrEnabled = !!this._globalUniforms.xrEnabled;
        this.updateTransparency();
        return false;
    }
    offset;
    sizeAttenuation;
    get size() {
        return this.uniforms.size.value;
    }
    set xrEnabled(value) {
        this.defines.XR_ENABLED = value;
        this.needsUpdate = true;
    }
    get xrEnabled() {
        return !!this.defines.XR_ENABLED;
    }
    _parameters;
    constructor(parameters, globalUniforms) {
        const uniforms = Object.assign(UniformsUtils.clone(ShaderLib.points.uniforms), {
            diffuse: { value: new Color(parameters.color) },
            map: { type: 't', value: parameters.map },
            offset: { value: new Vector2() },
            size: { value: parameters.size },
            opacity: { value: parameters.opacity ?? 1 },
            transparent: { value: parameters.transparent ?? false },
        }, globalUniforms);
        const params = Object.assign({
            uniforms: uniforms,
            defines: {
                USE_MAP: parameters.useTexture ?? true,
                USE_POINTUV: parameters.usePointUv === undefined ? true : parameters.usePointUv,
                USE_SIZEBUFFER: !!parameters.useSizeBuffer,
                USE_ROTATIONBUFFER: !!parameters.useRotationBuffer,
                RED_FORMAT: !!(parameters.map && parameters.map.format === RedFormat),
                XR_ENABLED: !!globalUniforms.xrEnabled,
            },
            vertexShader: vertexShader,
            fragmentShader: fragmentShader
        }, parameters);
        delete params.color;
        delete params.map;
        delete params.size;
        delete params.sizeAttenuation;
        delete params.useTexture;
        delete params.usePointUv;
        delete params.useSizeBuffer;
        delete params.useRotationBuffer;
        delete params.offset;
        delete params.flipY;
        super(params, globalUniforms);
        this._parameters = parameters;
        this.offset = parameters.offset;
        this.sizeAttenuation = parameters.sizeAttenuation;
        this.alphaTest = 0.001;
        this.side = DoubleSide; // Required to support billboards defined in reverse, which were not culled by previous implementation
    }
    clone() {
        const m = new Web3DMeshPointsMaterial(this._parameters, this._globalUniforms);
        m.sizeAttenuation = this.sizeAttenuation;
        return m;
    }
}
//# sourceMappingURL=Web3DMeshPointsMaterial.js.map