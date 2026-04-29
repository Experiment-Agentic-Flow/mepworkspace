import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';

@Injectable({
  providedIn: 'root',
})
export class AutocountImageService {
  constructor(private imageService: ImageService) {}

  async generatePatternDataUrl(search: SearchResult, rotation: number = 0): Promise<string> {
    if (!search || !search.url || !search.matches || search.matches.length < 1) {
      return;
    }

    const match = search.matches.reduce((maxConfidenceMatch, currentMatch) => {
      return maxConfidenceMatch.confidence > currentMatch.confidence ? maxConfidenceMatch : currentMatch;
    });

    const area: PatternSearchArea = {
      patternWidth: search.isAutomated ? match.width : search.width,
      patternHeight: search.isAutomated ? match.height : search.height,
      patternX: match.centerX,
      patternY: match.centerY,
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
