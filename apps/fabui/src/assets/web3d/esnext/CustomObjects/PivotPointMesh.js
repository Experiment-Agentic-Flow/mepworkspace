import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';
import { AlwaysDepth } from "three/src/constants.js";
import { MeshBasicNodeMaterial, wgslFn, attribute, uniform, varying, NodeType, vec2, modelViewMatrix, cameraProjectionMatrix } from '../Three.WebGPU.js';
const parameters = {
    size: 15,
    thickness: 2,
    opacity: 1,
};
export class PivotPointMesh extends Mesh {
    constructor(webgpu) {
        const material = webgpu ? new PivotNodeMaterial() : new PivotMaterial();
        super(new PlaneGeometry(0, 0), material);
        this.renderOrder = Infinity;
        this.onBeforeRender = (renderer) => {
            material.depthFunc = AlwaysDepth;
            renderer.getSize(material.resolution);
        };
    }
    updateMatrixWorld() {
        this.matrixWorld.makeTranslation(this.position);
    }
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
    }
}
class PivotMaterial extends ShaderMaterial {
    resolution;
    constructor() {
        const resolution = new Vector2();
        super({
            depthWrite: false,
            depthTest: false,
            transparent: true,
            uniforms: {
                resolution: { value: resolution },
                size: { value: parameters.size },
                thickness: { value: parameters.thickness },
                opacity: { value: parameters.opacity },
            },
            vertexShader: /* glsl */ `
				uniform float pixelRatio;
				uniform float size;
				uniform float thickness;
				uniform vec2 resolution;
				varying vec2 vUv;

				void main() {
					vUv = uv;

					float aspect = resolution.x / resolution.y;
					vec2 offset = uv * 2.0 - vec2( 1.0 );
					offset.y *= aspect;

					vec4 screenPoint = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
					screenPoint.xy += offset * ( size + thickness ) * screenPoint.w / resolution.x;

					gl_Position = screenPoint;

				}
			`,
            fragmentShader: /* glsl */ `
				uniform float size;
				uniform float thickness;
				uniform float opacity;

				varying vec2 vUv;
				void main() {
					float ht = 0.5 * thickness;
					float planeDim = size + thickness;
					float offset = ( planeDim - ht - 2.0 ) / planeDim;
					float texelThickness = ht / planeDim;

					vec2 r = vUv * 2.0 - vec2( 1.0 );
					float dist = abs( length( r ) - offset );
					float fw = fwidth( dist ) * 0.5;
					float a = smoothstep( texelThickness - fw, texelThickness + fw, dist );

					gl_FragColor = vec4( 1, 1, 1, opacity * ( 1.0 - a ) );
				}
			`,
        });
        this.resolution = resolution;
    }
}
class PivotNodeMaterial extends MeshBasicNodeMaterial {
    resolution = new Vector2();
    constructor() {
        super();
        this.depthWrite = false;
        this.depthTest = false;
        this.transparent = true;
        this.color.set(0xff0000);
        const uniforms = [
            uniform(this.resolution).label("resolution"),
            uniform(parameters.size).label("size"),
            uniform(parameters.thickness).label("thickness"),
            uniform(parameters.opacity).label("opacity"),
        ];
        // language=wgsl
        const vertexNode = wgslFn(`
			fn mainPosition(
				position: vec4<f32>,
				uv: vec2<f32>,
				modelViewMatrix: mat4x4<f32>
			) -> vec4<f32> {
				// PivotNodeMaterial Vertex Shader
				
				var U = object;
				
				varyings.vUv = uv;
				
				var aspect = U.resolution.x / U.resolution.y;
				var offset: vec2<f32> = uv * 2 - 1;
				offset.y *= aspect;
				
				var screenPoint: vec4<f32> = render.cameraProjectionMatrix * modelViewMatrix * position;
				screenPoint += vec4(offset * (U.size + U.thickness) * screenPoint.w / U.resolution.x, 0, 0);
				
				return screenPoint;
			}
		`, [...uniforms, cameraProjectionMatrix]);
        this.vertexNode = vertexNode({
            position: attribute("position", NodeType.VECTOR3),
            uv: attribute("uv", NodeType.VECTOR2),
            modelViewMatrix,
        });
        // language=wgsl
        const colorNode = wgslFn(`
			fn mainColor(vUv: vec2<f32>) -> vec4<f32> {
				// PivotNodeMaterial Fragment Shader
				
				var U = object;
				
				var ht: f32 = 0.5 * U.thickness;
				var planeDim: f32 = U.size + U.thickness;
				var offset: f32 = (planeDim - ht - 2) / planeDim;
				var texelThickness: f32 = ht / planeDim;

				var r: vec2<f32> = vUv * 2.0 - vec2(1);
				var dist: f32 = abs(length(r) - offset);
				var fw: f32 = fwidth(dist) * 0.5;
				var a: f32 = smoothstep(texelThickness - fw, texelThickness + fw, dist);

				return vec4(1, 1, 1, U.opacity * (1 - a));
			}
		`, [...uniforms]);
        this.colorNode = colorNode({ vUv: varying(vec2(), "vUv") });
    }
}
//# sourceMappingURL=PivotPointMesh.js.map