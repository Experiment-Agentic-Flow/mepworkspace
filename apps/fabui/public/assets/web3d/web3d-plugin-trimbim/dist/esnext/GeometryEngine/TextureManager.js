import { Texture } from "../TrimBim_generated/index.js";
export class TextureManager {
    modelId;
    messenger;
    texture = new Texture();
    transparency;
    constructor(modelId, messenger) {
        this.modelId = modelId;
        this.messenger = messenger;
    }
    async sendModelTextures(model) {
        const geometry = model.geometry();
        this.transparency = new Array(geometry.texturesLength());
        for (let i = 0; i < geometry.texturesLength(); i++) {
            const tex = geometry.textures(i, this.texture);
            const image = new Int8Array(tex.bytesLength());
            image.set(tex.bytesArray());
            const response = await this.messenger.request({ type: 3 /* MessageType.ADD_TEXTURE */, modelId: this.modelId, textureId: i, image: image, imageFormat: tex.type() }, [image.buffer]);
            this.transparency[i] = response.transparent;
        }
    }
    isTransparent(textureId) {
        return this.transparency[textureId];
    }
    async sendTexts(texts, styles) {
        const response = await this.messenger.request({
            type: 4 /* MessageType.ADD_TEXT_TEXTURES */,
            modelId: this.modelId,
            texts: texts,
            styles: styles
        });
        return response.textureDesc;
    }
}
//# sourceMappingURL=TextureManager.js.map