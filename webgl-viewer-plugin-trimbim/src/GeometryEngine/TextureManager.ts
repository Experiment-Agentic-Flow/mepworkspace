import {FontStyle, ITextTextureMessage, ITextureMessage, MessageType, TextTextureDescription} from "./WorkerMessages";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {Model, Texture} from "../TrimBim_generated";

export class TextureManager {
    private texture = new Texture();
    private transparency: boolean[];

    constructor(private modelId: string, private messenger: AbstractWorkerMessenger) {
    }

    async sendModelTextures(model: Model): Promise<void> {
        const geometry = model.geometry();
        this.transparency = new Array(geometry.texturesLength());
        for (let i = 0; i < geometry.texturesLength(); i++) {
            const tex = geometry.textures(i, this.texture);
            const image = new Int8Array(tex.bytesLength());
            image.set(tex.bytesArray());
            const response = await this.messenger.request({ type: MessageType.ADD_TEXTURE, modelId: this.modelId, textureId: i, image: image, imageFormat: tex.type() } as ITextureMessage, [image.buffer]);
            this.transparency[i] = response.transparent;
        }
    }

    isTransparent(textureId: number): boolean {
        return this.transparency[textureId];
    }

    async sendTexts(texts: string[], styles: FontStyle[]): Promise<TextTextureDescription[]> {
        const response = await this.messenger.request({
            type: MessageType.ADD_TEXT_TEXTURES,
            modelId: this.modelId,
            texts: texts,
            styles: styles
        } as ITextTextureMessage);
        return response.textureDesc;
    }

}
