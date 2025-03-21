import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { environment } from '../../environments/environment';

export const estimatesConfig: EstimatesConfig = {
  estimateTotalsURI: environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI,
  applicationId: environment.applicationId,
};
