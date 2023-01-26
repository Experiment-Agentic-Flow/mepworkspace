import { Injectable } from '@angular/core';

@Injectable()
export abstract class AnnotationsConfig {
  annotationsURI: string;
  drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
  measurementReportURI: string;
}
