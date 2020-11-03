import { EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { environment } from '../../environments/environment';

export const estimateTakeoffConfig: EstimateTakeoffConfig = {
  estimateItemURI: environment.estimateItemURI
};
