import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { environment } from '../../environments/environment';

export const estimatesConfig: EstimatesConfig = {
  estimateDataURI: '',
  applicationId: environment.applicationId,
  licenseFeatures: [],
  estimateDataURIV2: '',
};
