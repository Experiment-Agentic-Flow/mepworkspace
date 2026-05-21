import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';

@Injectable({
  providedIn: 'root',
})
export class AutocountImageService {
  constructor(private imageService: ImageService) {}

  async generatePatternDataUrl(search: SearchResult, rotation: number = 0): Promise<string> {
    if (!search || !search.url) {
      return;
    }

    let centerX = search.centerX;
    let centerY = search.centerY;
    let width = search.width;
    let height = search.height;

    if (search.matches?.length) {
      // sort descending by confidence, then take the first one as the best match
      const bestMatch = [...search.matches].sort((a, b) => b.confidence - a.confidence)[0];

      centerX = bestMatch.centerX;
      centerY = bestMatch.centerY;

      if (search.isAutomated) {
        width = bestMatch.width;
        height = bestMatch.height;
      }
    }

    const area: PatternSearchArea = {
      patternWidth: width,
      patternHeight: height,
      patternX: centerX,
      patternY: centerY,
    };

    const imageUrls = await this.getCroppedImageDataURLs([area], search.url, 0, rotation);

    return imageUrls[0];
  }

  async getCroppedImageDataURLs(
    patternSearchAreas: PatternSearchArea[],
    url: string,
    padding: number,
    rotation: number = 0
  ): Promise<string[]> {
    const areas = patternSearchAreas.map((patternSearchArea) => ({
      width: patternSearchArea.patternWidth,
      height: patternSearchArea.patternHeight,
      x: patternSearchArea.patternX,
      y: patternSearchArea.patternY,
    }));

    return await this.imageService.getCroppedImageDataURLs(areas, url, padding, rotation);
  }
}
