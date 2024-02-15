import { Injectable } from '@angular/core';

@Injectable()
export abstract class AnnotationsConfig {
  drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
}
