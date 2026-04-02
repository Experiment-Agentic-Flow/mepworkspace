import { Injectable } from '@angular/core';

@Injectable()
export abstract class DrawingCompareServiceConfig {
  drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
}
