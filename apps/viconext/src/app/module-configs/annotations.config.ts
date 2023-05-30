import { environment } from '../../environments/environment';
import { AnnotationsConfig } from '@hcworkspace/shared/estimating/annotations/data-access';

export const annotationsConfig: AnnotationsConfig = {
  annotationsURI: environment.annotationsURI,
  drawingCompareSettings: environment.drawingCompareSettings,
  measurementReportURI: environment.measurementReportURI,
};
