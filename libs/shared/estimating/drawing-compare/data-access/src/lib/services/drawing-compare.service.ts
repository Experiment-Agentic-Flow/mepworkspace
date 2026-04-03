import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, Inject, Signal } from '@angular/core';
import { DrawingCompareServiceConfig } from '../config/drawing-compare-service.config';
import { DRAWING_COMPARE_BASE_URI } from '@hcworkspace/shared/estimating/drawing-compare/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../drawing-compare-flags';
import { GetMatrixAutomaticRequest, GetMatrixManualRequest } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareService {
  readonly featureDrawingCompareServiceChange: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DrawingCompareServiceChange
  );

  constructor(
    @Inject(DrawingCompareServiceConfig) private drawingCompareConfig: DrawingCompareServiceConfig,
    @Inject(DRAWING_COMPARE_BASE_URI) private drawingCompareBaseUri: string,
    private httpClient: HttpClient,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  manuallyAlignDrawings(points: Array<{ key: string; value: number }>) {
    if (this.featureDrawingCompareServiceChange()) {
      const paramNames: Array<keyof GetMatrixManualRequest> = ['x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4'];
      const request: GetMatrixManualRequest = {} as GetMatrixManualRequest;

      points.forEach((point, index) => {
        request[paramNames[index]] = point.value;
      });

      return this.httpClient.post(`${this.drawingCompareBaseUri}/manual`, request);
    } else {
      let parameters = new HttpParams();

      points.forEach((point) => {
        parameters = parameters.set(point.key, point.value);
      });

      return this.httpClient.get(`${this.drawingCompareConfig.drawingCompareSettings.drawingCompareManualURI}`, {
        params: parameters,
      });    
    }
  }

  automaticallyAlignDrawings(image1Url, image2Url, features, percent, baseMatrix, rotation) {
    if (this.featureDrawingCompareServiceChange()) {
      const request: GetMatrixAutomaticRequest = {
        image1: image1Url,
        image2: image2Url,
        features: features,
        percent: percent,
        matrix: baseMatrix,
        rotation: rotation
      };
      return this.httpClient.post(`${this.drawingCompareBaseUri}/auto`, request);
    } else {
      let paramString = `?image1=${image1Url}&image2=${image2Url}&features=${features}&percent=${percent}&rotation=${rotation}`;

      if (baseMatrix) {
        paramString += `&matrix=${baseMatrix}`;
      }
      
      return this.httpClient.get(`${this.drawingCompareConfig.drawingCompareSettings.drawingCompareAutoURI}${paramString}`);
    }
  }
}
