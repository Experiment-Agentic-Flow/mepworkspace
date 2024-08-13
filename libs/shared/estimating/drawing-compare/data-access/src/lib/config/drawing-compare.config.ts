import { Injectable } from '@angular/core';

@Injectable()
export abstract class DrawingCompareConfig {
  drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
}
