import { AnnotationsConfig } from '@hcworkspace/shared/estimating/annotations/data-access';
import { environment } from '../../environments/environment';

export const annotationsConfig: AnnotationsConfig = {
  drawingCompareSettings: environment.drawingCompareSettings,
};
