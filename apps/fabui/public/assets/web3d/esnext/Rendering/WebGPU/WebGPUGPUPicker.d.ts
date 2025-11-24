import { GPUPicker } from "../../Picker/GPUPicker.js";
import { RenderingManager } from "../RenderingManager.js";
import { Web3DCamera } from "../Web3DCamera.js";
import { SettingsDispatcher } from "../../SettingsDispatcher.js";
import { Settings } from "../../common.js";
import { Vector2 } from "three";
export declare class WebGPUGPUPicker extends GPUPicker {
    private readonly coordsUniform;
    private readonly resolution;
    constructor(renderingManager: RenderingManager, camera: Web3DCamera, container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>);
    pickDepth(viewPosition: Vector2): Promise<{
        depth: number;
        tolerance: number;
    }>;
}
