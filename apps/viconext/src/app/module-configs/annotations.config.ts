import { environment } from '../../environments/environment';
import { AnnotationsConfig } from '@hcworkspace/shared/estimating/annotations/data-access';

export const annotationsConfig: AnnotationsConfig = {
  get drawingCompareSettings() {
    return {
      drawingCompareAutoURI: '',
      drawingCompareManualURI: '',
      drawingCompareFeatureCount: 5000,
      drawingCompareFeaturePercent: 40,
    };
  },
};


