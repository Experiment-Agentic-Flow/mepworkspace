import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  copyJobOrchestratorURI: '',
  estimateDataURI: '',
  drawingsURI: '',
  applicationId: environment.applicationId,
  licenseFeatures: [],
  estimateDataURIV2: '',
  estimateDataURIV3: '',
};
