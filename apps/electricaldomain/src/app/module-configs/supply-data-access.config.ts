import { SupplyDataAccessConfig } from '@hcworkspace/electricaldomain/supply/data-access';

import { environment } from '../../environments/environment';

export const supplyConfig: SupplyDataAccessConfig = {
  production: environment.production,
  supplyLogic_URI: environment.supplyLogic_URI,
};
