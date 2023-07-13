import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AutoRenameConfig } from '../config/auto-rename.config';
import { DrawingImage, ImageTextExtractionResponse } from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameService {
  constructor(@Inject(AutoRenameConfig) private autoRenameConfig: AutoRenameConfig, private httpClient: HttpClient) {}

  imageTextExtraction(
    selectedDrawingImages: Array<DrawingImage>,
    drawingImageSnapshotCoordinates: PatternSearchArea,
    sheetNumberSnapshotCoordinates: PatternSearchArea
  ): Observable<ImageTextExtractionResponse> {
    const body = {
      imageUrls: selectedDrawingImages.map((selectedDrawingImage) => selectedDrawingImage.imageUrl),
      imageTextExtractionCoordinates: [
        {
          centerX: drawingImageSnapshotCoordinates.patternX,
          centerY: drawingImageSnapshotCoordinates.patternY,
          height: drawingImageSnapshotCoordinates.patternHeight,
          width: drawingImageSnapshotCoordinates.patternWidth,
        },
        {
          centerX: sheetNumberSnapshotCoordinates.patternX,
          centerY: sheetNumberSnapshotCoordinates.patternY,
          height: sheetNumberSnapshotCoordinates.patternHeight,
          width: sheetNumberSnapshotCoordinates.patternWidth,
        },
      ],
    };

    return this.httpClient
      .post<{ data: ImageTextExtractionResponse }>(
        this.autoRenameConfig.patternURI + '/autocount/ImageTextExtraction',
        body
      )
      .pipe(map((response) => response.data));
  }

  verifyImageTextExtractionStatus(id: string): Observable<ImageTextExtractionResponse> {
    return this.httpClient
      .get<{ data: ImageTextExtractionResponse }>(
        `${this.autoRenameConfig.patternURI}/autocount/ImageTextExtraction/image-text-extraction-status/${id}`
      )
      .pipe(map((response) => response.data));
  }
}
