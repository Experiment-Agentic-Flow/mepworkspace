import { environment } from '../../environments/environment';
import { HvacStandardsConfig } from '@hcworkspace/shared/hvac/standards/data-access';

export const hvacStandardsConfig: HvacStandardsConfig = {
  shopDcsURI: environment.shopDcsURI,
};
