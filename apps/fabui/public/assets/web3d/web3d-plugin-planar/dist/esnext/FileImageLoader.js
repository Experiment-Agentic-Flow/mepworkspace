import { toImage } from "@technology/web3d/dist/esnext/Helpers/utils.js";
import { Texture } from 'three';
export class FileImageLoader {
    async getTexture(url) {
        const texture = new Texture();
        texture.image = await toImage(await (await fetch(url)).blob());
        return texture;
    }
}
//# sourceMappingURL=FileImageLoader.js.map