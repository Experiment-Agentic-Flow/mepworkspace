import { TakeoffConfig } from '@hcworkspace/hcui-legacy-takeoff-data-access';
import { environment } from '../../environments/environment';

export const takeoffConfig: TakeoffConfig = {
  takeoffV2_URI: environment.takeoffV2_URI,
};
