import { environment } from '../../environments/environment';
import { EcuiEstimatesConfig } from '@hcworkspace/ecui/estimates/data-access';
export const estimatesConfig: EcuiEstimatesConfig = {

  estimateURI: environment.estimateURI,
  takeoffURI : environment.takeoffURI,
  batchTakeoffURI: environment.batchTakeoffURI,
  estimateTotalsURI:environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI,
  estimateDataURI: environment.estimateDataURI,
  drawingsURI: environment.drawingsURI,
  systemURI: environment.systemURI,
  applicationId: environment.applicationId,
};
