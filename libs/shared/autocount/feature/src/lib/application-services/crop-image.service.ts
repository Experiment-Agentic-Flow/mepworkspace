import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';

@Injectable({
  providedIn: 'root',
})
export class CropImageService {
  private dataUrlCache: { [key: string]: string } = {};
  private imageCache: { [url: string]: HTMLImageElement } = {};

  async generatePatternDataUrl(search: SearchResult, subSearchId?: string, rotation: number = 0): Promise<string> {
    if (!search || !search.url || !search.matches || search.matches.length < 1) {
      return;
    }

    const targetSearch = subSearchId ? search.subSearches.find((s) => s.searchId === subSearchId) : search;

    const match = targetSearch.matches.reduce((maxConfidenceMatch, currentMatch) => {
      return maxConfidenceMatch.confidence > currentMatch.confidence ? maxConfidenceMatch : currentMatch;
    });

    const area = <PatternSearchArea>{
      patternWidth: targetSearch.width,
      patternHeight: targetSearch.height,
      patternX: match.centerX,
      patternY: match.centerY,
    };

    const imageUrls = await this.getDataUrls([area], targetSearch.url, 0, rotation);

    return imageUrls[0];
  }

  async getDataUrls(areas: PatternSearchArea[], url: string, padding: number, rotation: number = 0): Promise<string[]> {
    const result: string[] = [];
    let img = this.imageCache[url];

    if (!img) {
      this.invalidateCache();
      img = await this.createImage(url);
      this.imageCache[url] = img;
    }

    const cropCanvas = document.createElement('canvas');
    areas.forEach((item) => {
      const centerX = item.patternX;
      const centerY = img.height - item.patternY;
      const key = this.getDataUrlKey(centerX, centerY, item.patternWidth, item.patternHeight, padding, rotation);
      const cachedDataUrl = this.dataUrlCache[key];
      if (cachedDataUrl) {
        result.push(cachedDataUrl);
      } else {
        // draw cropped image
        const sourceWidth = item.patternWidth + padding;
        const sourceHeight = item.patternHeight + padding;

        const sourceX = centerX - sourceWidth / 2;
        const sourceY = centerY - sourceHeight / 2;
        const is90DegreesRotation = this.is90DegreesRotation(rotation);
        cropCanvas.width = is90DegreesRotation ? sourceHeight : sourceWidth;
        cropCanvas.height = is90DegreesRotation ? sourceWidth : sourceHeight;

        const context = cropCanvas.getContext('2d');
        // move to the center of the canvas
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

        const dataUrl = cropCanvas.toDataURL('image/png');
        this.dataUrlCache[key] = dataUrl;
        result.push(dataUrl);
      }
    });
    return result;
  }

  private is90DegreesRotation(rotation: number): boolean {
    return rotation % 360 !== 0 && rotation % 180 !== 0 && rotation % 90 === 0;
  }

  private invalidateCache() {
    this.imageCache = {};
    this.dataUrlCache = {};
  }

  private async createImage(url: string): Promise<HTMLImageElement> {
    return new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => resolve(img);
    });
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
