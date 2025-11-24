import { Color, DoubleSide, RedFormat } from "three";
import { wgslFn, attribute, varying, NodeType, vec2, vertexIndex, modelViewMatrix, cameraProjectionMatrix } from "../../Three.WebGPU.js";
import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
export class Web3DMeshPointsNodeMaterial extends Web3DNodeMaterial {
    offset;
    useSizeBuffer;
    usePointUv;
    redFormat;
    _parameters;
    _globalUniforms;
    constructor(parameters, globalUniforms) {
        const params = Object.assign({}, parameters);
        delete params.color;
        delete params.map;
        delete params.size;
        delete params.sizeAttenuation;
        delete params.usePointUv;
        delete params.useSizeBuffer;
        delete params.useRotationBuffer;
        delete params.offset;
        delete params.flipY;
        super(params);
        this._parameters = parameters;
        this._globalUniforms = globalUniforms;
        this.offset = parameters.offset; // TODO: Implement offset
        this.useSizeBuffer = !!parameters.useSizeBuffer;
        this.usePointUv = parameters.usePointUv === undefined ? true : parameters.usePointUv;
        this.redFormat = !!(parameters.map && parameters.map.format === RedFormat);
        this.alphaTest = 0.001;
        this.side = DoubleSide; // Required to support billboards defined in reverse, which were not culled by previous implementation
        this.addUniform('map', parameters.map, 'texture');
        this.addUniform('sizeAttenuation', +parameters.sizeAttenuation || 0); // TODO: Await Three.js support for boolean uniforms
        this.addUniform('diffuse', new Color(parameters.color));
        this.addUniform('size', parameters.size || 0);
        this.addUniform('opacity', parameters.opacity ?? 1);
        this.addUniform('viewSize', globalUniforms.viewSize.value);
        this.addUniform('pixelRatio', globalUniforms.pixelRatio.value); // TODO: Auto update?
        // Define vertex node instead of position node as it gives full control of the screen position:
        const vertexNode = wgslFn(this.getVertexShader(), [...this.getUniformsList(), cameraProjectionMatrix]);
        const vertexNodeParams = {
            position: attribute('position', NodeType.VECTOR3),
            instancePosition: attribute('instancePosition', NodeType.VECTOR3),
            pointSize: attribute('pointSize', NodeType.VECTOR4),
            pointUv: attribute('pointUv', NodeType.VECTOR4),
            vertexIndex,
            modelViewMatrix,
        };
        this.vertexNode = vertexNode(vertexNodeParams);
        const colorNode = wgslFn(this.getFragmentShader(), this.getUniformsList());
        this.colorNode = colorNode({ vUv: varying(vec2(), "vUv") });
        this.side = DoubleSide;
    }
    get sizeAttenuation() {
        return this.uniforms.sizeAttenuation.value === 1;
    }
    set sizeAttenuation(value) {
        this.uniforms.sizeAttenuation.value = +value;
    }
    clone() {
        const m = new Web3DMeshPointsNodeMaterial(this._parameters, this._globalUniforms);
        m.sizeAttenuation = this.sizeAttenuation;
        return m;
    }
    getVertexShader() {
        // language=wgsl
        return `
            fn mainPosition(
                position: vec3<f32>,
                instancePosition: vec3<f32>,
                ${this.useSizeBuffer ? 'pointSize: vec4<f32>,' : ''}
                ${this.usePointUv ? 'pointUv: vec4<f32>,' : ''}
                vertexIndex: u32,
                modelViewMatrix: mat4x4<f32>
            ) -> vec4<f32> {
                var U = object;
                
                 /*
                 * (-1,1)   2---1  (1,1)
                 *          | \ |
                 * (-1,-1)  3---0  (1,-1)
                 */
                var localIndex = vertexIndex % 6;
                if (localIndex == 3) { localIndex = 0; }
                if (localIndex == 4) { localIndex = 2; }
                if (localIndex == 5) { localIndex = 3; }
                
                var mvPosition: vec4<f32> = modelViewMatrix * vec4(instancePosition, 1);
                var pointPos: vec4<f32> = render.cameraProjectionMatrix * mvPosition;
                
                var vertexOffset: vec2<f32>;
                ${this.useSizeBuffer ?
            `vertexOffset = 2 * getVertexValue(pointSize, localIndex);
                    vertexOffset.y = -vertexOffset.y;` :
            `vertexOffset = position.xy * U.size;`}
                
                if (U.sizeAttenuation == 1) {
                    vertexOffset *= vec2(U.viewSize.y / U.viewSize.x, 1) * render.cameraProjectionMatrix[1][1] / pointPos.w;
                } else {
                    vertexOffset *= U.pixelRatio / U.viewSize;
                }
                
                pointPos /= pointPos.w;
                
                ${!this.usePointUv ? 'var pointUv = vec4<f32>(0, 0, 1, 1);' : ''}
                varyings.vUv = getVertexValue(pointUv, localIndex);
                    
                return pointPos + vec4<f32>(vertexOffset, 0, 0);
            }
            
            fn getVertexValue(pointValue: vec4<f32>, index: u32) -> vec2<f32> {
                switch index {
                    case 0: { return vec2(pointValue.z, pointValue.w); }
                    case 1: { return vec2(pointValue.z, pointValue.y); }
                    case 2: { return vec2(pointValue.x, pointValue.y); }
                    default: { return vec2(pointValue.x, pointValue.w); }
                }
            }
        `;
    }
    getFragmentShader() {
        // language=wgsl
        return `
            fn mainColor(vUv: vec2<f32>) -> vec4<f32> {
                var U = object;
                var diffuseColor = vec4<f32>(U.diffuse, U.opacity);
                var mapTexel = textureSample(map, map_sampler, vUv);
                ${this.redFormat ? `mapTexel = vec4<f32>(1, 1, 1, mapTexel.r);` : ``}
                diffuseColor *= mapTexel;
                if (diffuseColor.a <= 0) { discard; } // better selection effect
                return diffuseColor;
            }
        `;
    }
}
//# sourceMappingURL=Web3DMeshPointsNodeMaterial.js.map