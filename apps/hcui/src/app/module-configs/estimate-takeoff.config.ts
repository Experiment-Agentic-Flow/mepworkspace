import { EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { environment } from '../../environments/environment';

export const estimateTakeoffConfig: EstimateTakeoffConfig = {
  estimateLineItemURI: environment.estimateLineItemURI,
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
  takeoffOrchestratorURI: environment.takeoffOrchestratorURI,
};
