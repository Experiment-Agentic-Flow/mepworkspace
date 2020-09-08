import { colorToThreeJS } from "../Helpers/Utils";
import { BackgroundGradient, Color as IColor, BackgroundSetting } from "../../interfaces";
import { CubeTexture, Texture, ShaderLib, Color, Scene, WebGLRenderTargetCube, Uniform, UniformsUtils, Matrix4, Euler } from "three";
import { EquirectangularToCubeGenerator } from "./EquirectangularToCubeGenerator";
import { Api } from "../Api";
import { DepthPeelingRenderPass } from "./DepthPeelingRenderPass";
import { RenderingManager } from "./RenderingManager";

export class BackgroundManager {

    constructor(private renderingManager: RenderingManager, private api: Api, renderPass: DepthPeelingRenderPass) {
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
                const rotMatrix = backgroundMaterial.uniforms.rotMatrix.value as Matrix4;
                rotMatrix.makeRotationFromEuler(backgroundEuler);
                renderingManager.redraw();
            }
        });

        api.settings.backgroundSubject.subscribe(() => {
            this.update();
            renderingManager.redraw();
        });
    }

    update(): void {
        // Prevent blinking black background while texture is loading
        this.renderingManager.renderer.setClearColor("#FFFFFF");

        this.api.scene.background =
            this.toColor(this.api.settings.background) ||
            this.toGradient(this.api.settings.background) ||
            this.toSkybox(this.api.settings.background) as CubeTexture ||  // scene.background actually accepts WebGLRenderTargetCube too
            this.toTexture(this.api.settings.background);
    }

    private toGradient(background: BackgroundSetting): Texture {
        const gradient = background as BackgroundGradient;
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
    private toColor(background: BackgroundSetting): Color {
        return colorToThreeJS(background as IColor);
    }

    private toTexture(background: BackgroundSetting): Texture {
        if (background instanceof HTMLImageElement || background instanceof HTMLCanvasElement) {
            const texture = new Texture(background);
            texture.needsUpdate = true;
            return texture;
        }
    }

    private toSkybox(background: BackgroundSetting): CubeTexture | WebGLRenderTargetCube {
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

    private nearestPow2(size: number): number {
        return Math.pow(2, Math.ceil(Math.log(size) / Math.log(2)));
    }


    private getImagesFromSkyboxAtlas(srcImg: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement[] {
        const imgs: HTMLCanvasElement[] = [];
        const imageObj = srcImg;
        const size = imageObj.height / 3;
        for (let i = 0; i < 6; i++) {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = size;
            canvas.width = size;
            if (i === 0) context.drawImage(imageObj, size * 2, size, size, size, 0, 0, size, size);
            if (i === 1) context.drawImage(imageObj, 0, size * i, size, size, 0, 0, size, size);
            if (i === 2) context.drawImage(imageObj, size, 0, size, size, 0, 0, size, size);
            if (i === 3) context.drawImage(imageObj, size, size * 2, size, size, 0, 0, size, size);
            if (i === 4) context.drawImage(imageObj, size, size, size, size, 0, 0, size, size);
            if (i === 5) context.drawImage(imageObj, size * 3, size, size, size, 0, 0, size, size);
            imgs.push(canvas);
        }
        return imgs;
    }
}
