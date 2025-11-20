import { LinearFilter, RedFormat, RGBAFormat, Texture, } from "three";
import { toImage } from "./utils.js";
export var BorderMask;
(function (BorderMask) {
    BorderMask[BorderMask["None"] = 0] = "None";
    BorderMask[BorderMask["Top"] = 1] = "Top";
    BorderMask[BorderMask["Bottom"] = 2] = "Bottom";
    BorderMask[BorderMask["Left"] = 4] = "Left";
    BorderMask[BorderMask["Right"] = 8] = "Right";
    BorderMask[BorderMask["All"] = 15] = "All";
})(BorderMask || (BorderMask = {}));
var DrawCommandType;
(function (DrawCommandType) {
    DrawCommandType[DrawCommandType["TEXT"] = 0] = "TEXT";
    DrawCommandType[DrawCommandType["RECTANGLE"] = 1] = "RECTANGLE";
    DrawCommandType[DrawCommandType["IMAGE"] = 2] = "IMAGE";
})(DrawCommandType || (DrawCommandType = {}));
// TODO: Rename to TextureGenerator
export class AbstractTextureGenerator {
    lineSpace = 1.2;
    scaleByPixelRatio = true;
    static ATLAS_MARGIN = 4;
    measurementContext = document.createElement('canvas').getContext('2d');
    get pixelRatio() {
        return this.scaleByPixelRatio ? devicePixelRatio : 1;
    }
    calculateSize(td) {
        const lines = td.text.split(/\r?\n/);
        this.measurementContext.font = this.getFontString(td);
        const metrics = this.measurementContext.measureText(td.text);
        const localMargin = td.margin || 0;
        const lineHeight = this.getLineHeight(td);
        const bbAscent = metrics.actualBoundingBoxAscent;
        const bbLineHeight = bbAscent + metrics.actualBoundingBoxDescent;
        const height = lineHeight * (lines.length - 1) + bbLineHeight + 2 * localMargin;
        // The width of the texture is the width of the widest row:
        let width = 0;
        for (const l of lines) {
            const w = this.measurementContext.measureText(l).width;
            if (w > width)
                width = w;
        }
        width += 2 * localMargin;
        return { width, height, bbAscent };
    }
    getFontString(td) {
        const scaledSize = td.size * this.pixelRatio;
        return `${td.weight || ""} ${scaledSize}${td.sizeUnit || "px"} ${td.font}`;
    }
    getLineHeight(td) {
        let size = td.size;
        if (td.sizeUnit === "em" || td.sizeUnit === "rem")
            size *= parseInt(getComputedStyle(document.documentElement).fontSize);
        return size * this.lineSpace * this.pixelRatio;
    }
    static draw(ctx, cmd) {
        if (cmd.type === DrawCommandType.RECTANGLE)
            this.drawBorders(ctx, cmd);
        else if (cmd.type === DrawCommandType.TEXT)
            this.drawText(ctx, cmd);
        else if (cmd.type === DrawCommandType.IMAGE)
            this.drawImage(ctx, cmd);
        else
            throw new Error("Unknown draw command type");
    }
    static drawBorders(ctx, cmd) {
        if (cmd.backgroundColor) {
            ctx.fillStyle = cmd.backgroundColor;
            ctx.fillRect(cmd.x, cmd.y, cmd.width, cmd.height);
        }
        if (cmd.borderMask && cmd.borderColor) {
            ctx.strokeStyle = cmd.borderColor;
            ctx.lineWidth = cmd.borderWidth || 1;
            ctx.beginPath();
            ctx.moveTo(cmd.x, cmd.y);
            if (cmd.borderMask & BorderMask.Top)
                ctx.lineTo(cmd.x + cmd.width, cmd.y);
            ctx.moveTo(cmd.x, cmd.y + cmd.height);
            if (cmd.borderMask & BorderMask.Bottom)
                ctx.lineTo(cmd.x + cmd.width, cmd.y + cmd.height);
            ctx.moveTo(cmd.x, cmd.y);
            if (cmd.borderMask & BorderMask.Left)
                ctx.lineTo(cmd.x, cmd.y + cmd.height);
            ctx.moveTo(cmd.x + cmd.width, cmd.y);
            if (cmd.borderMask & BorderMask.Right)
                ctx.lineTo(cmd.x + cmd.width, cmd.y + cmd.height);
            ctx.stroke();
        }
    }
    static drawText(ctx, cmd) {
        ctx.fillStyle = cmd.color || "#ffffff";
        ctx.font = cmd.fontString;
        if (cmd.outlineWidth && cmd.outlineColor) {
            ctx.strokeStyle = cmd.outlineColor;
            ctx.lineWidth = cmd.outlineWidth;
            ctx.strokeText(cmd.text, cmd.x, cmd.y);
        }
        ctx.fillText(cmd.text, cmd.x, cmd.y);
    }
    static drawImage(ctx, cmd) {
        ctx.drawImage(cmd.image, cmd.x, cmd.y);
    }
}
// TODO: Rename to StaticTextureGenerator
export class TextureGenerator extends AbstractTextureGenerator {
    textures;
    atlasIndex = 0;
    static MAX_ATLAS_SIZE = 2048;
    atlasCanvas;
    samplesForCurrentAtlas;
    offsetX;
    offsetY;
    boundingBoxX;
    boundingBoxY;
    generateImageAtlases(images) {
        this.resetWorkingState();
        const drawCommands = new Array();
        for (const image of images) {
            if (image instanceof VideoFrame || image instanceof SVGImageElement)
                continue; // Not supported
            const width = image.width;
            const height = image.height;
            this.fitSample(width, height, drawCommands, false);
            // Create one image draw command:
            drawCommands.push({
                type: DrawCommandType.IMAGE,
                image,
                x: this.offsetX,
                y: this.offsetY,
            });
            this.registerSample(width, height);
        }
        // If current atlas contains textures, store it as a texture:
        if (this.samplesForCurrentAtlas > 0)
            this.makeAtlasTexture(drawCommands, false);
        return this.textures;
    }
    generateTextAtlases(textDescriptions, singleChannel = true) {
        this.resetWorkingState();
        const drawCommands = new Array();
        for (const td of textDescriptions) {
            const { width, height, bbAscent } = this.calculateSize(td);
            const lineHeight = this.getLineHeight(td);
            const localMargin = td.margin || 0;
            const lines = td.text.split(/\r?\n/);
            this.fitSample(width, height, drawCommands, singleChannel);
            // If background or border is requested, create a rectangle draw command:
            if (td.backgroundColor || td.borderColor)
                drawCommands.push({
                    type: DrawCommandType.RECTANGLE,
                    x: this.offsetX + localMargin + 1,
                    y: this.offsetY + localMargin + 1,
                    width,
                    height,
                    margin: localMargin,
                    backgroundColor: td.backgroundColor,
                    borderColor: td.borderColor,
                    borderWidth: td.borderWidth,
                    borderMask: td.borderMask,
                });
            // Create one text draw command per line:
            for (let i = 0; i < lines.length; ++i)
                drawCommands.push({
                    type: DrawCommandType.TEXT,
                    fontString: this.getFontString(td),
                    text: lines[i],
                    x: this.offsetX + localMargin + 1,
                    y: this.offsetY + bbAscent + i * lineHeight + localMargin + 1,
                    color: td.color,
                    outlineColor: td.outlineColor,
                    outlineWidth: td.outlineWidth,
                });
            this.registerSample(width, height);
        }
        // If current atlas contains textures, store it as a texture:
        if (this.samplesForCurrentAtlas > 0)
            this.makeAtlasTexture(drawCommands, singleChannel);
        return this.textures;
    }
    resetWorkingState() {
        this.textures = { atlases: [], samples: [] };
        this.atlasIndex = 0;
        this.resetCanvas();
    }
    fitSample(width, height, drawCommands, singleChannel) {
        // If does not fit at current offset, switch to a new row:
        if (!this.fits(width, height, TextureGenerator.ATLAS_MARGIN)) {
            this.offsetX = 0;
            this.offsetY = this.boundingBoxY;
        }
        // If still cannot fit, consider atlas as full, store it as a texture, and start a new one:
        if (!this.fits(width, height, TextureGenerator.ATLAS_MARGIN)) {
            this.makeAtlasTexture(drawCommands, singleChannel);
            this.resetCanvas();
        }
    }
    registerSample(width, height) {
        // Store as an atlas sample:
        this.textures.samples.push(this.createAtlasSample(width, height));
        // Update the atlas object
        this.boundingBoxX = Math.max(this.boundingBoxX, this.offsetX + width + TextureGenerator.ATLAS_MARGIN);
        this.boundingBoxY = Math.max(this.boundingBoxY, this.offsetY + height + TextureGenerator.ATLAS_MARGIN);
        this.offsetX += width + TextureGenerator.ATLAS_MARGIN;
    }
    resetCanvas() {
        this.samplesForCurrentAtlas = 0;
        this.offsetX = 0;
        this.offsetY = 0;
        this.boundingBoxX = 0;
        this.boundingBoxY = 0;
    }
    fits(width, height, margin) {
        return this.offsetX + width + margin <= TextureGenerator.MAX_ATLAS_SIZE &&
            this.offsetY + height + margin <= TextureGenerator.MAX_ATLAS_SIZE;
    }
    createAtlasSample(width, height) {
        this.samplesForCurrentAtlas++;
        return {
            atlasIndex: this.atlasIndex,
            offsetX: this.offsetX,
            offsetY: this.offsetY,
            width: width + 2,
            height: height + 2,
        };
    }
    makeAtlasTexture(drawCommands, singleChannel) {
        // Crating a square canvas as small as possible, containing the bounding box of its textures:
        const atlasSize = Math.max(this.boundingBoxX, this.boundingBoxY);
        this.atlasCanvas = document.createElement('canvas');
        this.atlasCanvas.width = atlasSize;
        this.atlasCanvas.height = atlasSize;
        // Drawing the text on the canvas and emptying the command array:
        const ctx = this.atlasCanvas.getContext('2d');
        for (const cmd of drawCommands)
            AbstractTextureGenerator.draw(ctx, cmd);
        drawCommands.length = 0;
        // Creating the atlas:
        this.textures.atlases.push({
            texture: TextureGenerator.createTextTexture(this.atlasCanvas, singleChannel),
            size: atlasSize,
        });
        this.atlasIndex++;
        disposeOfCanvas(this.atlasCanvas);
        this.atlasCanvas = undefined;
    }
    static createTextTexture(canvas, singleChannel) {
        const texture = new Texture();
        const disposeImage = () => {
            texture.image.close();
            texture.image = undefined;
        };
        toImage(canvas).then(image => {
            texture.image = image;
            texture.needsUpdate = true;
            texture.onUpdate = disposeImage;
        });
        texture.format = singleChannel ? RedFormat : RGBAFormat;
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.generateMipmaps = false;
        texture.premultiplyAlpha = true;
        return texture;
    }
}
export class DynamicTextureGenerator extends AbstractTextureGenerator {
    isWebgpu;
    // One sample corresponds to one atlas, with the same index:
    textures = { atlases: [], samples: [] };
    constructor(isWebgpu) {
        super();
        this.isWebgpu = isWebgpu;
    }
    /**
     * Generates an empty dynamic text texture, ready to be updated.
     * @param singleChannel Whether to use a single colour channel texture (default: true)
     */
    generateTextTexture(singleChannel = true) {
        const sample = {
            atlasIndex: this.textures.atlases.length,
            offsetX: 0, offsetY: 0,
            width: 0, height: 0,
        };
        const atlasCanvas = document.createElement('canvas');
        const atlasTexture = {
            texture: this.createTextTexture(atlasCanvas, singleChannel),
            canvas: atlasCanvas,
            size: 0,
        };
        this.textures.atlases.push(atlasTexture);
        this.textures.samples.push(sample);
        return sample;
    }
    /**
     * Updates an existing dynamic text texture.
     * @param atlasID The atlas ID (same as sample ID) of the texture to update
     * @param textDescription The text description to write into the texture
     * @param singleChannel Whether to use a single colour channel texture (default: true)
     */
    updateTextTexture(atlasID, textDescription, singleChannel = true) {
        const { width, height, bbAscent } = this.calculateSize(textDescription);
        const lineHeight = this.getLineHeight(textDescription);
        const localMargin = textDescription.margin || 0;
        const lines = textDescription.text.split(/\r?\n/);
        const drawCommands = new Array();
        // If background or border is requested, create a rectangle draw command:
        if (textDescription.backgroundColor || textDescription.borderColor)
            drawCommands.push({
                type: DrawCommandType.RECTANGLE,
                x: 1,
                y: 1,
                width,
                height,
                margin: localMargin,
                backgroundColor: textDescription.backgroundColor,
                borderColor: textDescription.borderColor,
                borderWidth: textDescription.borderWidth,
                borderMask: textDescription.borderMask,
            });
        // Create one text draw command per line:
        for (let i = 0; i < lines.length; ++i)
            drawCommands.push({
                type: DrawCommandType.TEXT,
                fontString: this.getFontString(textDescription),
                text: lines[i],
                x: localMargin + 1,
                y: bbAscent + i * lineHeight + localMargin + 1,
                color: textDescription.color,
                outlineColor: textDescription.outlineColor,
                outlineWidth: textDescription.outlineWidth,
            });
        const sample = this.textures.samples[atlasID];
        sample.width = width + 2;
        sample.height = height + 2;
        const atlas = this.textures.atlases[atlasID];
        // Expand canvas if necessary:
        const bbWidth = sample.width + AbstractTextureGenerator.ATLAS_MARGIN;
        const bbHeight = sample.height + AbstractTextureGenerator.ATLAS_MARGIN;
        const canvas = atlas.canvas;
        if (bbWidth > canvas.width || bbHeight > canvas.height) {
            // Text no longer fits in canvas, so we resize it with some extra space:
            canvas.width = ~~(bbWidth * 1.3) + 1;
            canvas.height = ~~(bbHeight * 1.3) + 1;
            atlas.size = Math.max(canvas.width, canvas.height);
            // Textures cannot be resized, need to create a new one:
            atlas.texture.dispose();
            atlas.texture = this.createTextTexture(canvas, singleChannel);
        }
        // CLearing the canvas and drawing the new text:
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const cmd of drawCommands)
            AbstractTextureGenerator.draw(ctx, cmd);
        atlas.texture.needsUpdate = true;
    }
    getAtlasTexture(atlasID) {
        return this.textures.atlases[atlasID].texture;
    }
    disposeOfText(atlasID) {
        const atlas = this.textures.atlases[atlasID];
        if (!atlas)
            return;
        atlas.texture.dispose();
        if (atlas.canvas)
            disposeOfCanvas(atlas.canvas);
        delete this.textures.atlases[atlasID];
        delete this.textures.samples[atlasID];
    }
    dispose() {
        for (const sample of this.textures.samples)
            if (sample)
                this.disposeOfText(sample.atlasIndex);
    }
    createTextTexture(canvas, singleChannel) {
        const texture = new Texture(canvas);
        texture.needsUpdate = true;
        texture.format = singleChannel ? RedFormat : RGBAFormat;
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.generateMipmaps = false;
        texture.premultiplyAlpha = true;
        if (this.isWebgpu)
            texture.flipY = false; // Canvas to texture converter should handle texture flipping. This is required here because we don't convert dynamic labels to image bitmap.
        return texture;
    }
}
// Some iOS versions have a bug where canvas elements are not properly garbage collected. Safer to
// dispose of it explicitly:
// Ref: https://bugs.webkit.org/show_bug.cgi?id=195325
const disposeOfCanvas = (canvas) => {
    canvas.width = 0;
    canvas.height = 0;
    canvas.remove();
};
//# sourceMappingURL=TextureGenerator.js.map