import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { DRAWING_COMPARE_BASE_URI } from '@hcworkspace/shared/estimating/drawing-compare/tokens';
import { GetMatrixAutomaticRequest, GetMatrixManualRequest } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareService {
  constructor(
    @Inject(DRAWING_COMPARE_BASE_URI) private drawingCompareBaseUri: string,
    private httpClient: HttpClient
  ) {}

  manuallyAlignDrawings(points: Array<{ key: string; value: number }>) {
    const paramNames: Array<keyof GetMatrixManualRequest> = ['x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4'];
    const request: GetMatrixManualRequest = {} as GetMatrixManualRequest;

    points.forEach((point, index) => {
      request[paramNames[index]] = point.value;
    });

    return this.httpClient.post(`${this.drawingCompareBaseUri}/manual`, request);
  }

  automaticallyAlignDrawings(
    image1Url: string,
    image2Url: string,
    features: number,
    percent: number,
    baseMatrix: string | null,
    rotation: number
  ) {
    const request: GetMatrixAutomaticRequest = {
      image1: image1Url,
      image2: image2Url,
      features: features,
      percent: percent,
      matrix: baseMatrix,
      rotation: rotation,
    };
    return this.httpClient.post(`${this.drawingCompareBaseUri}/auto`, request);
  }
}
