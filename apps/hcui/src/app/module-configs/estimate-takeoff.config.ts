import { EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { environment } from '../../environments/environment';

export const estimateTakeoffConfig: EstimateTakeoffConfig = {
  takeoffV2_URI: environment.takeoffV2_URI
};
