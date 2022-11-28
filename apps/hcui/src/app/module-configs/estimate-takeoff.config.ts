import { EstimateTakeoffConfig } from '@hcworkspace/takeoff/estimate/data-access';
import { environment } from '../../environments/environment';

export const estimateTakeoffConfig: EstimateTakeoffConfig = {
  estimateLineItemURI: environment.estimateLineItemURI,
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
};
