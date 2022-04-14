import {
    Camera,
    DepthTexture,
    Mesh,
    OrthographicCamera,
    PlaneBufferGeometry, Scene,
    ShaderMaterial, Texture,
    Vector2, Vector3, Vector4,
    WebGLRenderTarget
} from "three";
import { WVCamera } from "../Rendering/WVCamera";
import { SettingsDispatcher } from "../SettingsDispatcher";
import { Settings } from "../common";
import { RenderingManager } from "../Rendering/RenderingManager";
import { UnsignedByteType } from "three";

export class GPUPicker {

    private readonly uniforms = {
        depthTexture: { value: null as Texture },
        pickCoords: { value: new Vector2() },
        depthTextureSize: { value : new Vector2() },
    };

    private readonly defines = {
        TOLERANCE: 0,
    };

    // Picking scene:
    private readonly pickScene = new Scene();
    private readonly pickCamera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
    private readonly material: ShaderMaterial;
    private readonly renderTarget = new WebGLRenderTarget(1, 1, {type: UnsignedByteType});

    constructor(
        private renderingManager: RenderingManager,
        private camera: WVCamera,
        private container: HTMLElement,
        private settingsDispatcher: SettingsDispatcher<Settings>,
    ) {
        const geometry = new PlaneBufferGeometry(2, 2);
        this.material = new ShaderMaterial({
            uniforms: this.uniforms,
            defines: this.defines,
            fragmentShader,
            vertexShader,
        });
        const plane = new Mesh(geometry, this.material);
        plane.scale.set(1, -1, 1); // Invert y axis of texture to correspond with scene
        this.pickScene.add(plane);
    }

    /**
     * Pick the GPU depth buffer.
     * @param screenPosition The 2D screen coordinate to be picked
     * @param tolerance The tolerance of the pick (snapping to nearby pixels if they are closer to the camera), measured in view space units
     * @returns A 3D vector representing the world space point of the pick
     */
    pick = (() => {
        const viewSize = new Vector2();
        const viewPosition = new Vector2();

        return (screenPosition: Vector2): Vector3 | undefined => {
            if (this.renderingManager.isWebgpu())
                return; // TODO: add WebGPU support

            this.renderingManager.renderer.getSize(viewSize);
            const dimensions = this.container.getBoundingClientRect();
            const tolerance = this.settingsDispatcher.settings.navigationSnapDistance || 0;
            const depthTexture = this.renderingManager.composer.renderTarget.depthTexture;

            viewPosition.set(
                (screenPosition.x - dimensions.left) / this.container.clientWidth,
                (screenPosition.y - dimensions.top) / this.container.clientHeight
            ).multiply(viewSize);

            const depth = this.pickDepth(viewPosition.x, viewPosition.y, depthTexture, tolerance);
            if (depth === undefined) return undefined;
            else return screenToWorldPoint(viewPosition, depth, this.camera, viewSize);
        };
    })();

    /**
     * Pick depth buffer by reading depth texture from within GLSL and rendering to a constant
     * plane onto 1x1 render target.
     * A square with side length 2*tolerance around the coordinate is picked, and the smallest depth
     * inside this square is chosen.
     * Mock scene based on https://stackoverflow.com/a/56502915/10559142, but using custom shaders.
     * @param x The x coordinate to be picked
     * @param y The y coordinate to be picked
     * @param depthTexture The depth texture to pick from
     * @param tolerance The tolerance, or snap distance, of the pick. Set to 0 to pick only selected pixel.
     * @returns The depth value, in [0, 1]
     */
    private pickDepth = (() => {
        const viewSize = new Vector2();
        const depths = new Uint8Array(4);

        return (x: number, y: number, depthTexture: DepthTexture, tolerance: number): number | undefined => {
            const pixelRatio = window.devicePixelRatio;
            this.renderingManager.renderer.getSize(viewSize);

            this.uniforms.depthTexture.value = depthTexture;
            this.uniforms.pickCoords.value.set(x * pixelRatio, y * pixelRatio);
            this.uniforms.depthTextureSize.value.copy(viewSize).multiplyScalar(pixelRatio);

            const correctedTolerance = Math.round(tolerance * pixelRatio);
            if (this.defines.TOLERANCE !== correctedTolerance) {
                this.defines.TOLERANCE = correctedTolerance;
                this.material.needsUpdate = true;
            }

            this.renderingManager.renderer.setRenderTarget(this.renderTarget);
            this.renderingManager.renderer.render(this.pickScene, this.pickCamera);
            this.renderingManager.renderer.readRenderTargetPixels(this.renderTarget, 0, 0, 1, 1, depths);

            // If all components are 255, depth is assumed to be 1.0 and it is assumed to be a background hit. No geometry has been picked:
            if (depths[0] === 255 && depths[1] === 255 && depths[2] === 255 && depths[3] === 255) return undefined;
            else return unpackRGBAToDepth(depths[0], depths[1], depths[2], depths[3]);
        };
    })();

}

/**
 * Returns the world space point given a screen coordinate (in pixels) and a depth sample (as read
 * from the depth buffer).
 */
const screenToWorldPoint = (() => {
    const sp = new Vector2();   // Screen position
    const pos = new Vector3();  // Global position

    return (screenPosition: Vector2, depthSample: number, camera: Camera, viewSize: Vector2): Vector3 => {
        sp.copy(screenPosition).divide(viewSize);

        return pos.set(sp.x, 1.0 - sp.y, depthSample)
            .subScalar(0.5)                                  // [0,1]^3 -> [-0.5, 0.5]^3
            .multiplyScalar(2)                               // -> [-1,1]^3
            .applyMatrix4(camera.projectionMatrixInverse)       // Camera relative position
            .applyMatrix4(camera.matrixWorld);                  // World position
    };
})();

// language=GLSL
const fragmentShader = `
    #include <packing>

    uniform sampler2D depthTexture;
    uniform vec2 pickCoords;
    uniform vec2 depthTextureSize;
    
    /**
     * Finding the lowest depth value ("snappng" to the geometry closest to the camera) in a square
     * of side length 2 * tolerance + 1 around the picked point.
     * This implementation avoids using a nested loop since it causes problems on Windows/ANGLE devices.
     */
    float snap(vec2 pickUv, vec2 depthTextureSize) {
        float lowest = 1.0;
        const int kernelSize = 2 * TOLERANCE + 1;
        const int area = kernelSize * kernelSize;
        
        for (int i=0; i<area; ++i) {
            int x = int(mod(float(i), float(kernelSize))) - TOLERANCE;
            int y = (i / kernelSize) - TOLERANCE;
            vec2 d = vec2(x, y) / depthTextureSize;
            float depth = texture2D(depthTexture, pickUv + d).x;
            if (depth < lowest) lowest = depth;
        }
        
        return lowest;
    }

    void main() {
        vec2 pixelSize = 1.0 / depthTextureSize;    // Size of a pixel in UV space
        vec2 pickUv = pickCoords * pixelSize;       // UV coordinate of the picked point
        pickUv = vec2(pickUv.x, 1.0 - pickUv.y);    // v-axis correction
        
        float depth = texture2D(depthTexture, pickUv).x;            // First, attempt to pick the single pixel under the picked point
        if (depth == 1.0) depth = snap(pickUv, depthTextureSize);   // If nothing was picked (background hit), try to snap to nearby geometry closest to camera plane
        if (depth == 1.0) gl_FragColor = vec4(1.0);                 // Depth value is in [0,1], but encoding expects input in [0,1[. Thus, if depth is exactly 1 (background was picked), return the largest possible value.
        else gl_FragColor = packDepthToRGBA(depth);                 // Depth is packed into an RGBA pixel colour as not all browsers (Safari) support outputting as float
    }
`;

// language=GLSL
const vertexShader = `
    void main() {
        vec4 modelViewPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * modelViewPosition;
    }
`;

const unpackRGBAToDepth = (() => {
    const rgba = new Vector4();
    const unpackFactors = new Vector4(
        255 / 256 / 256 / 256 / 256,
        255 / 256 / 256 / 256,
        255 / 256 / 256,
        255 / 256,
    );

    return (r: number, g: number, b: number, a: number): number => {
        return rgba.set(r, g, b, a).dot(unpackFactors) / 255;
    };
})();
