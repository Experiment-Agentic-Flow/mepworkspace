import { Injectable } from "@angular/core";

@Injectable()
export abstract class AnnotationsConfig {
  annotationsURI: string;
  drawingCompareSettings: {
    drawingCompareURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  }
}
