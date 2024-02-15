import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';

@Injectable({
  providedIn: 'root',
})
export class AutocountImageService {
  constructor(private imageService: ImageService) {}

  async generatePatternDataUrl(search: SearchResult, subSearchId?: string, rotation: number = 0): Promise<string> {
    if (!search || !search.url || !search.matches || search.matches.length < 1) {
      return;
    }

    const targetSearch = subSearchId ? search.subSearches.find((s) => s.searchId === subSearchId) : search;

    if (targetSearch.matches.length < 1) {
      return;
    }

    const match = targetSearch.matches.reduce((maxConfidenceMatch, currentMatch) => {
      return maxConfidenceMatch.confidence > currentMatch.confidence ? maxConfidenceMatch : currentMatch;
    });

    const area = <PatternSearchArea>{
      patternWidth: targetSearch.isAutomated ? match.width : targetSearch.width,
      patternHeight: targetSearch.isAutomated ? match.height : targetSearch.height,
      patternX: match.centerX,
      patternY: match.centerY,
    };

    const imageUrls = await this.getCroppedImageDataURLs([area], targetSearch.url, 0, rotation);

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
