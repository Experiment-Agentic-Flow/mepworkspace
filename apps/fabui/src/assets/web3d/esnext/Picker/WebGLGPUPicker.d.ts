import { Vector2 } from "three";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { SettingsDispatcher } from "../SettingsDispatcher.js";
import { Settings } from "../common.js";
import { RenderingManager } from "../Rendering/RenderingManager.js";
import { GPUPicker } from "./GPUPicker.js";
export declare class WebGLGPUPicker extends GPUPicker {
    private readonly depthCopyMaterial;
    constructor(renderingManager: RenderingManager, camera: Web3DCamera, container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>);
    pickDepth(viewPosition: Vector2, tolerance1: Vector2, tolerance2: Vector2): Promise<{
        depth: number;
        tolerance: number;
    }>;
    dispose(): void;
}
