import { colorToThreeJS } from "../Helpers/Utils";
import { CubeTexture, Texture, ShaderLib, Uniform, Matrix4, Euler } from "three";
import { EquirectangularToCubeGenerator } from "./EquirectangularToCubeGenerator";
export class BackgroundManager {
    constructor(renderingManager, api, renderPass) {
        this.renderingManager = renderingManager;
        this.api = api;
        // language=GLSL
        ShaderLib.cube.vertexShader = `
            uniform mat4 rotMatrix;
            varying vec3 vWorldDirection; 
            #include <common>
            void main() {
                vWorldDirection = transformDirection(position, rotMatrix);
                // coordinate system correction, Z is up
                vWorldDirection = vec3(-vWorldDirection.x, vWorldDirection.z, vWorldDirection.y);
                #include <begin_vertex>
                #include <project_vertex>
                gl_Position.z = gl_Position.w; // set z to camera.far
            }
        `;
        const backgroundEuler = new Euler(0, 0, 0);
        ShaderLib.cube.uniforms.rotMatrix = new Uniform(new Matrix4());
        api.settings.backgroundRotationSubject.subscribe((degree) => {
            backgroundEuler.z = degree * Math.PI / 180;
            const backgroundMaterial = renderPass.getBackgroundMaterial();
            if (backgroundMaterial) {
                const rotMatrix = backgroundMaterial.uniforms.rotMatrix.value;
                rotMatrix.makeRotationFromEuler(backgroundEuler);
                renderingManager.redraw();
            }
        });
        api.settings.backgroundSubject.subscribe(() => {
            this.update();
            renderingManager.redraw();
        });
    }
    update() {
        // Prevent blinking black background while texture is loading
        this.renderingManager.renderer.setClearColor("#FFFFFF");
        this.api.scene.background =
            this.toColor(this.api.settings.background) ||
                this.toGradient(this.api.settings.background) ||
                this.toSkybox(this.api.settings.background) || // scene.background actually accepts WebGLRenderTargetCube too
                this.toTexture(this.api.settings.background);
    }
    toGradient(background) {
        const gradient = background;
        if (gradient.topColor && gradient.bottomColor) {
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 2;
            const context = canvas.getContext("2d");
            context.fillStyle = "#" + colorToThreeJS(gradient.topColor).getHexString();
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = "#" + colorToThreeJS(gradient.bottomColor).getHexString();
            context.fillRect(0, 1, 1, 1);
            const texture = this.toTexture(canvas);
            // crop half pixel on top and bottom for better vertical gradients
            texture.repeat.y = (canvas.height - 1) / canvas.height;
            texture.offset.y = 0.5 / canvas.height;
            return texture;
        }
    }
    toColor(background) {
        return colorToThreeJS(background);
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
                textureSrc.needsUpdate = true;
                const equiToCube = new EquirectangularToCubeGenerator(textureSrc, { resolution: this.nearestPow2(background.height * 0.6) });
                return equiToCube.update(this.renderingManager.renderer);
            }
        }
        else if (background instanceof Array) {
            const cubeTexture = new CubeTexture(background);
            cubeTexture.needsUpdate = true;
            return cubeTexture;
        }
    }
    nearestPow2(size) {
        return Math.pow(2, Math.ceil(Math.log(size) / Math.log(2)));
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
}
//# sourceMappingURL=BackgroundManager.js.map