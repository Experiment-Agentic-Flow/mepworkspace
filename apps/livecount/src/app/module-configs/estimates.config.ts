import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/hcui/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  estimateDataURI: environment.estimateDataURI,
  estimateURI: environment.estimateURI,
  drawingsURI: environment.drawingsURI,
  systemURI: environment.systemURI,
  takeoffV2_URI: 'environment.takeoffV2_URI',
};
