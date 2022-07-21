import { environment } from '../../environments/environment';
import { HcuiEstimatesConfig } from '@hcworkspace/hcui/estimates/data-access';

export const hcuiEstimatesConfig: HcuiEstimatesConfig = {
  estimateDataURI: environment.estimateDataURI,
  estimateURI: environment.estimateURI,
  drawingsURI: environment.drawingsURI,
  systemURI: environment.systemURI,
  takeoffV2_URI: 'environment.takeoffV2_URI',
  applicationId: environment.applicationId,
  licenseFeatures: environment.licenseFeatures,
};
