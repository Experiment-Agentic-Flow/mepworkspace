import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  copyJobOrchestratorURI: environment.copyJobOrchestratorURI,
  estimateDataURI: environment.estimateDataURI,
  estimateDataURIV2: environment.estimateDataURIV2,
  estimateDataURIV3: environment.estimateDataURIV3,
  drawingsURI: environment.drawingsURI,
  applicationId: environment.applicationId,
  licenseFeatures: environment.licenseFeatures,
};
