import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  drawingsURI: environment.drawingsURI,
  applicationId: environment.applicationId,
  licenseFeatures: environment.licenseFeatures,
};
