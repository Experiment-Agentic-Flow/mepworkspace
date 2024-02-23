import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { environment } from '../../environments/environment';

export const estimatesConfig: EstimatesConfig = {
  estimateDataURI: environment.estimateDataURI,
  estimateDataURIV2: environment.estimateDataURIV2,
  applicationId: environment.applicationId,
  licenseFeatures: environment.licenseFeatures,
};
