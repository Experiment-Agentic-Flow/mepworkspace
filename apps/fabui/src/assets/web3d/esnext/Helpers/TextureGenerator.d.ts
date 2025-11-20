import { Texture } from "three";
export declare enum BorderMask {
    None = 0,
    Top = 1,
    Bottom = 2,
    Left = 4,
    Right = 8,
    All = 15
}
interface DrawStyle {
    margin?: number;
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderMask?: BorderMask;
}
export interface TextDescription extends DrawStyle {
    text: string;
    font: string;
    size: number;
    sizeUnit?: string;
    weight?: string;
    outlineWidth?: number;
    outlineColor?: string;
}
export interface AtlasDefinition {
    texture: Texture;
    canvas?: HTMLCanvasElement;
    size: number;
}
export interface AtlasSample {
    atlasIndex: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
}
export interface AtlasRepresentation {
    atlases: AtlasDefinition[];
    samples: AtlasSample[];
}
declare enum DrawCommandType {
    TEXT = 0,
    RECTANGLE = 1,
    IMAGE = 2
}
interface DrawCommand {
    type: DrawCommandType;
    x: number;
    y: number;
}
export declare abstract class AbstractTextureGenerator {
    lineSpace: number;
    scaleByPixelRatio: boolean;
    protected static readonly ATLAS_MARGIN = 4;
    protected readonly measurementContext: CanvasRenderingContext2D;
    get pixelRatio(): number;
    protected calculateSize(td: TextDescription): {
        width: number;
        height: number;
        bbAscent: number;
    };
    protected getFontString(td: TextDescription): string;
    protected getLineHeight(td: TextDescription): number;
    protected static draw(ctx: CanvasRenderingContext2D, cmd: DrawCommand): void;
    private static drawBorders;
    private static drawText;
    private static drawImage;
}
export declare class TextureGenerator extends AbstractTextureGenerator {
    private textures;
    private atlasIndex;
    static readonly MAX_ATLAS_SIZE = 2048;
    private atlasCanvas;
    private samplesForCurrentAtlas;
    private offsetX;
    private offsetY;
    private boundingBoxX;
    private boundingBoxY;
    generateImageAtlases(images: CanvasImageSource[]): AtlasRepresentation;
    generateTextAtlases(textDescriptions: Array<TextDescription>, singleChannel?: boolean): AtlasRepresentation;
    private resetWorkingState;
    private fitSample;
    private registerSample;
    private resetCanvas;
    private fits;
    private createAtlasSample;
    private makeAtlasTexture;
    private static createTextTexture;
}
export declare class DynamicTextureGenerator extends AbstractTextureGenerator {
    protected isWebgpu: boolean;
    private textures;
    constructor(isWebgpu: boolean);
    /**
     * Generates an empty dynamic text texture, ready to be updated.
     * @param singleChannel Whether to use a single colour channel texture (default: true)
     */
    generateTextTexture(singleChannel?: boolean): AtlasSample;
    /**
     * Updates an existing dynamic text texture.
     * @param atlasID The atlas ID (same as sample ID) of the texture to update
     * @param textDescription The text description to write into the texture
     * @param singleChannel Whether to use a single colour channel texture (default: true)
     */
    updateTextTexture(atlasID: number, textDescription: TextDescription, singleChannel?: boolean): void;
    getAtlasTexture(atlasID: number): Texture;
    disposeOfText(atlasID: number): void;
    dispose(): void;
    private createTextTexture;
}
export {};
