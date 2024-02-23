import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { environment } from '../../environments/environment';

export const estimatesConfig: EstimatesConfig = {
  takeoffURI: environment.takeoffURI,
  batchTakeoffURI: environment.batchTakeoffURI,
  estimateTotalsURI: environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI,
  estimateDataURI: environment.estimateDataURI,
  applicationId: environment.applicationId,
};
