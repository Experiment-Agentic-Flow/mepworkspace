import { Camera, OrthographicCamera, Vector2, Vector3, RenderTarget, Scene } from "three";
import { SettingsDispatcher } from "../SettingsDispatcher.js";
import { Settings } from "../common.js";
import { RenderingManager } from "../Rendering/RenderingManager.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
export declare abstract class GPUPicker {
    protected renderingManager: RenderingManager;
    protected camera: Web3DCamera;
    protected container: HTMLElement;
    protected settingsDispatcher: SettingsDispatcher<Settings>;
    protected readonly pickScene: Scene;
    protected readonly pickCamera: OrthographicCamera;
    protected readonly singlePixelRT: RenderTarget<import("three").Texture>;
    protected readonly smallRT: RenderTarget<import("three").Texture>;
    protected intervalId: any;
    protected depths: Float32Array<ArrayBuffer>;
    protected readonly depthCopyRT: RenderTarget;
    protected constructor(renderingManager: RenderingManager, camera: Web3DCamera, container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>);
    /**
     * Pick the GPU depth buffer.
     * @param screenPosition The 2D screen coordinate to be picked
     * @returns A 3D vector representing the world space point of the pick
     */
    pick: (screenPosition: Vector2) => Promise<{
        point?: Vector3;
        depth?: number;
        tolerance: number;
    }>;
    protected abstract pickDepth(viewPosition: Vector2, tolerance1: Vector2, tolerance2: Vector2): Promise<{
        depth: number;
        tolerance: number;
    }>;
    protected updateRenderTargetSize(): boolean;
    dispose(): void;
    /**
     * Returns the world space point given a view coordinate and a depth sample (as read
     * from the depth buffer).
     */
    protected static viewToWorldPoint: (viewPosition: Vector2, depthSample: number, camera: Camera) => Vector3;
}
