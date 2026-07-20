import { environment } from '../../environments/environment';
import { FmsEnvironmentsConfig } from '@hcworkspace/fmsconnect/feature';

export const fmsConfig: FmsEnvironmentsConfig = {
  fmsConnectEnvironment: environment.fmsEnvironment,
};
