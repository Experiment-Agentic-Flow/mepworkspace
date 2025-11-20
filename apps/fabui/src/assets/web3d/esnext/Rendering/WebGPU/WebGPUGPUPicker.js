import { GPUPicker } from "../../Picker/GPUPicker.js";
import { DoubleSide, Mesh, PlaneGeometry, Vector2, WebGPUCoordinateSystem } from "three";
import { MeshBasicNodeMaterial, textureLoad, vec2, uniform } from "../../Three.WebGPU.js";
export class WebGPUGPUPicker extends GPUPicker {
    coordsUniform = uniform(vec2(new Vector2));
    resolution = new Vector2();
    constructor(renderingManager, camera, container, settingsDispatcher) {
        super(renderingManager, camera, container, settingsDispatcher);
        this.pickCamera.coordinateSystem = WebGPUCoordinateSystem;
        this.pickCamera.updateProjectionMatrix();
        const geometryFX = new PlaneGeometry(2, 2);
        const materialFX = new MeshBasicNodeMaterial();
        materialFX.side = DoubleSide;
        const quad = new Mesh(geometryFX, materialFX);
        quad.scale.set(1, -1, 1);
        this.pickScene.add(quad);
        const depthTexture = this.renderingManager.composer.depthTexture;
        materialFX.colorNode = textureLoad(depthTexture, this.coordsUniform);
    }
    async pickDepth(viewPosition) {
        const renderer = this.renderingManager.renderer; // WebGPURenderer
        this.resolution.set(this.renderingManager.width, this.renderingManager.height);
        // @ts-ignore
        this.coordsUniform.value.copy(viewPosition).multiply(this.resolution).floor();
        renderer.setRenderTarget(this.singlePixelRT);
        renderer.clear();
        renderer.render(this.pickScene, this.pickCamera);
        const buffer = await renderer.readRenderTargetPixelsAsync(this.singlePixelRT, 0, 0, 1, 1);
        const depth = buffer[0];
        return { depth: depth === 1 ? undefined : (depth + 1) / 2, tolerance: 1 }; // Depth correction: WebGPU in Chrome returns depth buffer values in [-1,1]
    }
}
//# sourceMappingURL=WebGPUGPUPicker.js.map