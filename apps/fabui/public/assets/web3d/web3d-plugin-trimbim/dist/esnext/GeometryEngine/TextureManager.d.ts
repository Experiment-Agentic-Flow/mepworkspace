import { FontStyle, TextTextureDescription } from "./WorkerMessages.js";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
import { Model } from "../TrimBim_generated/index.js";
export declare class TextureManager {
    private modelId;
    private messenger;
    private texture;
    private transparency;
    constructor(modelId: string, messenger: AbstractWorkerMessenger);
    sendModelTextures(model: Model): Promise<void>;
    isTransparent(textureId: number): boolean;
    sendTexts(texts: string[], styles: FontStyle[]): Promise<TextTextureDescription[]>;
}
