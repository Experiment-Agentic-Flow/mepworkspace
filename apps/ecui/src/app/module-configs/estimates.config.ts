import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
export const estimatesConfig: EstimatesConfig = {
  estimateURI: environment.estimateURI,
  takeoffURI: environment.takeoffURI,
  batchTakeoffURI: environment.batchTakeoffURI,
  estimateTotalsURI: environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI,
  estimateDataURI: environment.estimateDataURI,
  drawingsURI: environment.drawingsURI,
  systemURI: environment.systemURI,
  applicationId: environment.applicationId,
};
