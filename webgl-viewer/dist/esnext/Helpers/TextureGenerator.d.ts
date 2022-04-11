import { Texture } from "three";
export interface TextTextures {
    atlases: Array<{
        texture: Texture;
        size: number;
    }>;
    samples: AtlasSample[];
}
export interface AtlasSample {
    atlasIndex: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
}
export declare class TextureGenerator {
    static readonly MAX_ATLAS_SIZE = 2048;
    private static readonly TEXT_ATLAS_MARGIN;
    private textures;
    private atlasIndex;
    private readonly measurementContext;
    private atlasCanvas;
    private samplesForCurrentAtlas;
    private offsetX;
    private offsetY;
    private boundingBoxX;
    private boundingBoxY;
    generateTextTextures(textDescriptions: Array<{
        text: string;
        font: string;
        size: number;
    }>): TextTextures;
    private resetCanvas;
    private fits;
    private createAtlasSample;
    private makeTextAtlasTexture;
    private static createTextTexture;
}
