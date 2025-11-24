import { BackSide, BoxGeometry, FrontSide, Matrix4, Mesh, ShaderLib, ShaderMaterial, Uniform, UniformsUtils, WebGLCubeRenderTarget } from "three";
import { Background } from "./Background.js";
// copy of ShaderLib.background.fragmentShader, but with dithering
// language=glsl
const backgroundFragShader = `
#include <common>
#include <dithering_pars_fragment>
uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;

void main() {
	vec4 texColor = texture2D( t2D, vUv );
    texColor.rgb *= backgroundIntensity;
    gl_FragColor = texColor;
    
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <dithering_fragment>
}
`;
export class WebGLBackground extends Background {
    createPlaneMaterial() {
        const material = new ShaderMaterial({
            uniforms: UniformsUtils.clone(ShaderLib.background.uniforms),
            vertexShader: ShaderLib.background.vertexShader,
            fragmentShader: backgroundFragShader,
            side: FrontSide,
            depthTest: false,
            depthWrite: false,
            fog: false,
            dithering: true
        });
        // enable code injection for non-built-in material
        Object.defineProperty(material, 'map', {
            get: function () {
                return this.uniforms.t2D.value;
            }
        });
        return material;
    }
    renderCubemap() {
        if (this.boxMesh === undefined) {
            const uniforms = UniformsUtils.clone(ShaderLib.backgroundCube.uniforms);
            uniforms.rotMatrix = new Uniform(new Matrix4());
            const backgroundMaterial = new ShaderMaterial({
                uniforms: uniforms,
                vertexShader: ShaderLib.backgroundCube.vertexShader,
                fragmentShader: ShaderLib.backgroundCube.fragmentShader,
                side: BackSide,
                depthTest: false,
                depthWrite: false,
                fog: false
            });
            const boxGeometry = new BoxGeometry(100, 100, 100);
            this.boxMesh = new Mesh(boxGeometry, backgroundMaterial);
            this.boxMesh.frustumCulled = false; // Required for correct rendering in VR
            boxGeometry.deleteAttribute('normal');
            boxGeometry.deleteAttribute('uv');
            // enable code injection for non-built-in material
            Object.defineProperty(this.boxMesh.material, 'envMap', {
                get: function () {
                    return this.uniforms.envMap.value;
                }
            });
            this.backgroundScene.children.length = 0;
            this.backgroundScene.add(this.boxMesh);
        }
        if (this.planeMesh) {
            this.backgroundScene.remove(this.planeMesh);
            this.planeMesh = undefined;
        }
        const texture = this.settingsDispatcher.settings.background === "environment" ? this.renderingManager.uniforms.envMap.value :
            (this.background instanceof WebGLCubeRenderTarget ? this.background.texture : this.background);
        this.boxMesh.material.uniforms.envMap.value = texture;
        if (this.currentBackground !== this.background ||
            this.currentBackgroundVersion !== texture.version) {
            this.boxMesh.material.needsUpdate = true;
            this.currentBackground = this.background;
            this.currentBackgroundVersion = texture.version;
        }
        this.syncCamera();
        this.renderingManager.renderer.render(this.backgroundScene, this.backgroundCamera);
    }
}
//# sourceMappingURL=WebGLBackground.js.map