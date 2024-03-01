import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  takeoffURI: environment.takeoffURI,
  batchTakeoffURI: environment.batchTakeoffURI,
  estimateTotalsURI: environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI,
  drawingsURI: environment.drawingsURI,
  applicationId: environment.applicationId,
};
