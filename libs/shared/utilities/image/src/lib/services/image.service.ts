import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ImageService {
  private dataUrlCache: { [key: string]: string } = {};
  private imageCache: { [url: string]: HTMLImageElement } = {};

  async loadImage(url: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
    });
  }

  async loadImageFromFile(file: File) {
    const url = URL.createObjectURL(file);
    const img = await this.loadImage(url);
    URL.revokeObjectURL(url);
    return img;
  }

  async getCroppedImageDataURLs(
    areas: { width: number; height: number; x: number; y: number }[],
    url: string,
    padding: number,
    rotation: number = 0
  ): Promise<string[]> {
    const result: string[] = [];
    let img = this.imageCache[url];

    if (!img) {
      this.invalidateCache();
      img = await this.loadImage(url);
      this.imageCache[url] = img;
    }

    areas.forEach((area) => {
      const centerX = area.x;
      const centerY = img.height - area.y;
      const key = this.getDataUrlKey(centerX, centerY, area.width, area.height, padding, rotation);
      const cachedDataUrl = this.dataUrlCache[key];

      if (cachedDataUrl) {
        result.push(cachedDataUrl);
      } else {
        const cropCanvasResult = this.createCropHtmlCanvasElementFromImage(img, area, padding, rotation);
        const dataUrl = cropCanvasResult.toDataURL('image/png');
        this.dataUrlCache[key] = dataUrl;
        result.push(dataUrl);
      }
    });

    return result;
  }

  private createCropHtmlCanvasElementFromImage(
    img: HTMLImageElement,
    area: { width: number; height: number; x: number; y: number },
    padding: number,
    rotation: number 
  ): HTMLCanvasElement {
    const cropCanvas = document.createElement('canvas');
    const centerX = area.x;
    const centerY = img.height - area.y;

    // Calculate source dimensions and position
    const sourceWidth = area.width + padding;
    const sourceHeight = area.height + padding;
    const sourceX = centerX - sourceWidth / 2;
    const sourceY = centerY - sourceHeight / 2;

    // Determine canvas dimensions based on rotation
    const is90DegreesRotation = this.is90DegreesRotation(rotation);
    cropCanvas.width = is90DegreesRotation ? sourceHeight : sourceWidth;
    cropCanvas.height = is90DegreesRotation ? sourceWidth : sourceHeight;

    const context = cropCanvas.getContext('2d');
    if (!context) throw new Error('Failed to create canvas context');

    // Move to the center of the canvas
    context.translate(cropCanvas.width / 2, cropCanvas.height / 2);
    context.rotate((rotation * Math.PI) / 180);
    context.drawImage(
      img,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      -sourceWidth / 2,
      -sourceHeight / 2,
      sourceWidth,
      sourceHeight
    );

    return cropCanvas;
  }

  async getCroppedImageData(
    area: { width: number; height: number; x: number; y: number },
    url: string,
    padding: number = 0,
    rotation: number = 0
  ): Promise<ImageData> {
    const img = await this.loadImage(url);
    const canvasElement = this.createCropHtmlCanvasElementFromImage(img, area, padding, rotation);
    return canvasElement.getContext('2d')?.getImageData(0, 0, canvasElement.width, canvasElement.height);
  }

  private is90DegreesRotation(rotation: number): boolean {
    return rotation % 360 !== 0 && rotation % 180 !== 0 && rotation % 90 === 0;
  }

  private invalidateCache() {
    this.imageCache = {};
    this.dataUrlCache = {};
  }

  private getDataUrlKey(
    x: number,
    y: number,
    width: number,
    height: number,
    padding: number,
    rotation: number
  ): string {
    return x + '-' + y + '-' + width + '-' + height + '-' + padding + '-' + rotation;
  }
}
