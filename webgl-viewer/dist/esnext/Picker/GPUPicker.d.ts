import { Vector2, Vector3 } from "three";
import { WVCamera } from "../Rendering/WVCamera";
import { SettingsDispatcher } from "../SettingsDispatcher";
import { Settings } from "../common";
import { RenderingManager } from "../Rendering/RenderingManager";
export declare class GPUPicker {
    private renderingManager;
    private camera;
    private container;
    private settingsDispatcher;
    private readonly uniforms;
    private readonly defines;
    private readonly pickScene;
    private readonly pickCamera;
    private readonly material;
    private readonly renderTarget;
    constructor(renderingManager: RenderingManager, camera: WVCamera, container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>);
    /**
     * Pick the GPU depth buffer.
     * @param screenPosition The 2D screen coordinate to be picked
     * @param tolerance The tolerance of the pick (snapping to nearby pixels if they are closer to the camera), measured in view space units
     * @returns A 3D vector representing the world space point of the pick
     */
    pick: (screenPosition: Vector2) => Vector3 | undefined;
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
    private pickDepth;
}
