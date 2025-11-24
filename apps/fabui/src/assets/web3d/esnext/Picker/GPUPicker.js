import { FloatType, OrthographicCamera, Vector2, Vector3, RenderTarget, Scene, NearestFilter, LinearMipmapLinearFilter, HalfFloatType, } from "three";
export class GPUPicker {
    renderingManager;
    camera;
    container;
    settingsDispatcher;
    pickScene = new Scene();
    pickCamera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
    singlePixelRT = new RenderTarget(1, 1, { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter });
    smallRT = new RenderTarget(5, 5, { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter });
    intervalId;
    depths = new Float32Array(this.smallRT.width * this.smallRT.height * 4);
    depthCopyRT;
    constructor(renderingManager, camera, container, settingsDispatcher) {
        this.renderingManager = renderingManager;
        this.camera = camera;
        this.container = container;
        this.settingsDispatcher = settingsDispatcher;
        this.depthCopyRT = new RenderTarget(1, 1, {
            // iOS does not support linear filtering for float textures, we sacrifice precision
            type: renderingManager.isLinearFilteringFloatSupported() ? FloatType : HalfFloatType,
            generateMipmaps: true, // efficient downscaling to single pixel
            minFilter: LinearMipmapLinearFilter
        });
        // TODO: Do this also for WebGPU?
        // check screen size change periodically, as resize and shader compilation takes time, ideally we do it while user is idle
        this.intervalId = setInterval(() => {
            if (this.updateRenderTargetSize() && !this.settingsDispatcher.settings.useWebgpu)
                void this.pickDepth(new Vector2(), new Vector2(), new Vector2()); // force recompile shaders
        }, 1000);
    }
    /**
     * Pick the GPU depth buffer.
     * @param screenPosition The 2D screen coordinate to be picked
     * @returns A 3D vector representing the world space point of the pick
     */
    pick = (() => {
        const viewSize = new Vector2();
        const viewPosition = new Vector2();
        return async (screenPosition) => {
            this.renderingManager.renderer.getSize(viewSize);
            const dimensions = this.container.getBoundingClientRect();
            const tolerance = this.settingsDispatcher.settings.navigationSnapDistance || 0;
            if (this.container.clientWidth === 0 || this.container.clientHeight === 0)
                return undefined;
            viewPosition.set((screenPosition.x - dimensions.left) / this.container.clientWidth, (screenPosition.y - dimensions.top) / this.container.clientHeight);
            // this will perform 3 depth samples: 1px around pointer, tolerance px around pointer and whole screen average
            const result = await this.pickDepth(viewPosition, new Vector2().setScalar(1).divide(viewSize), new Vector2().setScalar(tolerance).divide(viewSize));
            if (result.depth !== undefined)
                result.point = GPUPicker.viewToWorldPoint(viewPosition, result.depth, this.camera);
            return result;
        };
    })();
    updateRenderTargetSize() {
        const depthTexture = this.renderingManager.composer.depthTexture;
        if (this.depthCopyRT.width !== depthTexture.image.width && depthTexture.image.width !== undefined ||
            this.depthCopyRT.height !== depthTexture.image.height && depthTexture.image.height !== undefined) {
            this.depthCopyRT.setSize(depthTexture.image.width, depthTexture.image.height);
            return true;
        }
        return false;
    }
    dispose() {
        clearInterval(this.intervalId);
    }
    /**
     * Returns the world space point given a view coordinate and a depth sample (as read
     * from the depth buffer).
     */
    static viewToWorldPoint = (() => {
        const pos = new Vector3(); // Global position
        return (viewPosition, depthSample, camera) => {
            pos.set(viewPosition.x, 1.0 - viewPosition.y, depthSample)
                .subScalar(0.5) // [0,1]^3 -> [-0.5, 0.5]^3
                .multiplyScalar(2) // -> [-1,1]^3
                .applyMatrix4(camera.projectionMatrixInverse) // Camera relative position
                .applyMatrix4(camera.matrixWorld); // World position
            return pos.clone();
        };
    })();
}
//# sourceMappingURL=GPUPicker.js.map