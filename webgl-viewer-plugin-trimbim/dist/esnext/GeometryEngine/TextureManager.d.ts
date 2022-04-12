import { FontStyle, TextTextureDescription } from "./WorkerMessages";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
import { Model } from "../TrimBim_generated";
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
