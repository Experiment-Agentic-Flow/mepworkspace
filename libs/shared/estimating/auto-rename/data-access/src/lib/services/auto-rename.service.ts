import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  DrawingImage,
  DrawingRename,
  ImageTextExtractionResponse,
} from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameService {
  constructor(
    @Inject(DRAWINGS_BASE_URI) private drawingsBaseUri,
    @Inject(PATTERN_BASE_URI) private patternBaseUri: string,
    private httpClient: HttpClient
  ) {}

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
      .post<{ data: ImageTextExtractionResponse }>(`${this.patternBaseUri}/ImageTextExtraction`, body)
      .pipe(map((response) => response.data));
  }

  renameDrawings(renameDrawings: Array<DrawingRename>): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.drawingsBaseUri}/drawing/rename`, {
      drawings: renameDrawings.map((renameDrawing) => ({
        id: renameDrawing.id,
        name: renameDrawing.extractedDrawingName,
        numberText: renameDrawing.extractedNumberText,        
      })),
    });
  }

  verifyImageTextExtractionStatus(id: string): Observable<ImageTextExtractionResponse> {
    return this.httpClient
      .get<{ data: ImageTextExtractionResponse }>(`${this.patternBaseUri}/ImageTextExtraction/${id}`)
      .pipe(map((response) => response.data));
  }
}
