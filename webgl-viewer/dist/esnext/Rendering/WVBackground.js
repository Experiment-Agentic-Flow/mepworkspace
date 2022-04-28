import { Color, CubeTexture, Euler, Matrix4, Scene, Texture, Uniform, WebGLCubeRenderTarget, BackSide, FrontSide, Mesh, BoxBufferGeometry, ShaderMaterial, ShaderLib, PlaneBufferGeometry, PerspectiveCamera, RepeatWrapping, MathUtils } from "three";
import { cloneUniforms } from "three/src/renderers/shaders/UniformsUtils";
import { EquirectangularToCubeGenerator } from "./EquirectangularToCubeGenerator";
// copy of ShaderLib.background.fragmentShader, but with dithering
const backgroundFragShader = `
#include <common>
#include <dithering_pars_fragment>
uniform sampler2D t2D;
varying vec2 vUv;

void main() {
	vec4 texColor = texture2D( t2D, vUv );
	gl_FragColor = mapTexelToLinear( texColor );
	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <dithering_fragment>
}
`;
export class WVBackground {
    constructor(renderingManager, settingsDispatcher, camera) {
        this.renderingManager = renderingManager;
        this.settingsDispatcher = settingsDispatcher;
        this.camera = camera;
        this.currentBackgroundVersion = 0;
        this.backgroundEuler = new Euler();
        this.backgroundScene = new Scene();
        this.backgroundCamera = new PerspectiveCamera();
        this.update();
        this.settingsDispatcher.subscribe("background", () => {
            this.update();
            this.renderingManager.redraw();
        });
        this.settingsDispatcher.subscribe("environmentMapUrl", () => {
            this.renderingManager.redraw();
        });
        this.settingsDispatcher.subscribe("backgroundRotation", () => {
            this.renderingManager.redraw();
        });
    }
    syncCamera() {
        this.backgroundEuler.x = -Math.PI / 2;
        this.backgroundEuler.z = this.settingsDispatcher.settings.backgroundRotation * Math.PI / 180;
        this.backgroundCamera.quaternion.setFromEuler(this.backgroundEuler);
        this.backgroundCamera.quaternion.multiply(this.camera.quaternion);
        if (this.backgroundCamera.aspect !== this.camera.aspect ||
            this.backgroundCamera.fov !== this.camera.fov) {
            this.backgroundCamera.aspect = this.camera.aspect;
            this.backgroundCamera.fov = this.camera.fov;
            this.backgroundCamera.updateProjectionMatrix();
        }
    }
    update() {
        this.background =
            this.toColor(this.settingsDispatcher.settings.background) ||
                this.toGradient(this.settingsDispatcher.settings.background) ||
                this.toSkybox(this.settingsDispatcher.settings.background) ||
                this.toTexture(this.settingsDispatcher.settings.background);
    }
    toGradient(background) {
        const gradient = background;
        if (gradient.topColor && gradient.bottomColor) {
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 2;
            const context = canvas.getContext("2d");
            context.fillStyle = "#" + gradient.topColor.getHexString();
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = "#" + gradient.bottomColor.getHexString();
            context.fillRect(0, 1, 1, 1);
            const texture = this.toTexture(canvas);
            // crop half pixel on top and bottom for better vertical gradients
            texture.repeat.y = (canvas.height - 1) / canvas.height;
            texture.offset.y = 0.5 / canvas.height;
            return texture;
        }
    }
    toColor(background) {
        const color = background;
        return color.r !== undefined && color.g !== undefined && color.b !== undefined ? color : undefined;
    }
    toTexture(background) {
        if (background instanceof HTMLImageElement || background instanceof HTMLCanvasElement) {
            const texture = new Texture(background);
            texture.needsUpdate = true;
            return texture;
        }
    }
    toSkybox(background) {
        if (background instanceof HTMLImageElement || background instanceof HTMLCanvasElement) {
            if (background.height * 4 === background.width * 3) {
                const cubeTexture = new CubeTexture(this.getImagesFromSkyboxAtlas(background));
                cubeTexture.needsUpdate = true;
                return cubeTexture;
            }
            else if (background.height * 2 === background.width) {
                const textureSrc = new Texture(background);
                textureSrc.wrapS = RepeatWrapping;
                textureSrc.needsUpdate = true;
                const equiToCube = new EquirectangularToCubeGenerator(textureSrc, { resolution: MathUtils.ceilPowerOfTwo(background.height * 0.6) });
                return equiToCube.update(this.renderingManager.renderer);
            }
        }
        else if (background instanceof Array) {
            const cubeTexture = new CubeTexture(background);
            cubeTexture.needsUpdate = true;
            return cubeTexture;
        }
    }
    getImagesFromSkyboxAtlas(srcImg) {
        const imgs = [];
        const imageObj = srcImg;
        const size = imageObj.height / 3;
        for (let i = 0; i < 6; i++) {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = size;
            canvas.width = size;
            if (i === 0)
                context.drawImage(imageObj, size * 2, size, size, size, 0, 0, size, size);
            if (i === 1)
                context.drawImage(imageObj, 0, size * i, size, size, 0, 0, size, size);
            if (i === 2)
                context.drawImage(imageObj, size, 0, size, size, 0, 0, size, size);
            if (i === 3)
                context.drawImage(imageObj, size, size * 2, size, size, 0, 0, size, size);
            if (i === 4)
                context.drawImage(imageObj, size, size, size, size, 0, 0, size, size);
            if (i === 5)
                context.drawImage(imageObj, size * 3, size, size, size, 0, 0, size, size);
            imgs.push(canvas);
        }
        return imgs;
    }
    render() {
        // Ignore background in AR
        if (this.renderingManager.xr.isStartedAR)
            return;
        const renderer = this.renderingManager.renderer;
        renderer.clearDepth();
        if (!this.background && !this.renderingManager.uniforms.envMap.value)
            return;
        if (this.background && (this.background instanceof CubeTexture || this.background instanceof WebGLCubeRenderTarget) ||
            this.settingsDispatcher.settings.background === "environment" && this.renderingManager.uniforms.envMap.value) {
            if (this.boxMesh === undefined) {
                const uniforms = cloneUniforms(ShaderLib.cube.uniforms);
                uniforms.rotMatrix = new Uniform(new Matrix4());
                const backgroundMaterial = new ShaderMaterial({
                    uniforms: uniforms,
                    vertexShader: ShaderLib.cube.vertexShader,
                    fragmentShader: ShaderLib.cube.fragmentShader,
                    side: BackSide,
                    depthTest: false,
                    depthWrite: false,
                    fog: false
                });
                const boxGeometry = new BoxBufferGeometry(100, 100, 100);
                this.boxMesh = new Mesh(boxGeometry, backgroundMaterial);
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
            // @ts-ignore
            this.boxMesh.material.uniforms.envMap.value = texture;
            // @ts-ignore
            this.boxMesh.material.uniforms.flipEnvMap.value = texture.isCubeTexture ? -1 : 1;
            if (this.currentBackground !== this.background ||
                this.currentBackgroundVersion !== texture.version) {
                // @ts-ignore
                this.boxMesh.material.needsUpdate = true;
                this.currentBackground = this.background;
                this.currentBackgroundVersion = texture.version;
            }
        }
        else if (this.background && this.background instanceof Texture) {
            if (this.planeMesh === undefined) {
                const planeGeometry = new PlaneBufferGeometry(2, 2);
                this.planeMesh = new Mesh(planeGeometry, new ShaderMaterial({
                    uniforms: cloneUniforms(ShaderLib.background.uniforms),
                    vertexShader: ShaderLib.background.vertexShader,
                    fragmentShader: backgroundFragShader,
                    side: FrontSide,
                    depthTest: false,
                    depthWrite: false,
                    fog: false,
                    dithering: true
                }));
                planeGeometry.deleteAttribute('normal');
                // enable code injection for non-built-in material
                Object.defineProperty(this.planeMesh.material, 'map', {
                    get: function () {
                        return this.uniforms.t2D.value;
                    }
                });
                this.backgroundScene.children.length = 0;
                this.backgroundScene.add(this.planeMesh);
            }
            if (this.boxMesh) {
                this.backgroundScene.remove(this.boxMesh);
                this.boxMesh = undefined;
            }
            // @ts-ignore
            this.planeMesh.material.uniforms.t2D.value = this.background;
            if (this.background.matrixAutoUpdate === true) {
                // @ts-ignore
                this.background.updateMatrix();
            }
            // @ts-ignore
            this.planeMesh.material.uniforms.uvTransform.value.copy(this.background.matrix);
            if (this.currentBackground !== this.background ||
                this.currentBackgroundVersion !== this.background.version) {
                // @ts-ignore
                this.planeMesh.material.needsUpdate = true;
                this.currentBackground = this.background;
                this.currentBackgroundVersion = this.background.version;
            }
        }
        else if (this.background && this.background instanceof Color) {
            renderer.setClearColor(this.background);
            renderer.setClearAlpha(1);
            renderer.clear();
            return;
        }
        this.syncCamera();
        renderer.render(this.backgroundScene, this.backgroundCamera);
    }
}
//# sourceMappingURL=WVBackground.js.map