import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';

@Injectable({
  providedIn: 'root',
})
export class CropImageService {
  private dataUrlCache: { [key: string]: string } = {};
  private imageCache: { [url: string]: HTMLImageElement } = {};

  async generatePatternDataUrl(search: SearchResult, subSearchId?: string): Promise<string> {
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

    const imageUrls = await this.getDataUrls([area], targetSearch.url, 0);

    return imageUrls[0];
  }

  async getDataUrls(areas: PatternSearchArea[], url: string, padding: number): Promise<string[]> {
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

      const key = this.getDataUrlKey(centerX, centerY, item.patternWidth, item.patternHeight, padding);
      const cachedDataUrl = this.dataUrlCache[key];
      if (cachedDataUrl) {
        result.push(cachedDataUrl);
      } else {
        // draw cropped image
        const width = item.patternWidth + padding;
        const height = item.patternHeight + padding;

        const sourceX = centerX - width / 2;
        const sourceY = centerY - height / 2;
        cropCanvas.width = width;
        cropCanvas.height = height;
        cropCanvas.getContext('2d').drawImage(img, sourceX, sourceY, width, height, 0, 0, width, height);
        const dataUrl = cropCanvas.toDataURL('image/png');
        this.dataUrlCache[key] = dataUrl;
        result.push(dataUrl);
      }
    });
    return result;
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

  private getDataUrlKey(x: number, y: number, width: number, height: number, padding: number): string {
    return x + '-' + y + '-' + width + '-' + height + '-' + padding;
  }
}
