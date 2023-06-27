import { Injectable } from '@angular/core';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameDrawingImageService {
  constructor(private imageService: ImageService) {}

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
