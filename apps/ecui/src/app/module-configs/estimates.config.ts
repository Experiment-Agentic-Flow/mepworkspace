import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/ecui/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  estimateURI: environment.estimateURI,
  takeoffURI : environment.takeoffURI,
  batchTakeoffURI: environment.batchTakeoffURI,
  estimateTotalsURI:environment.estimateTotalsURI,
  estimateItemURI: environment.estimateItemURI
};
