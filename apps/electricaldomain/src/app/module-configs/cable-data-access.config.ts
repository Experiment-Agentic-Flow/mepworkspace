import { CableDataAccessConfig } from '@hcworkspace/electricaldomain/cable/data-access';

import { environment } from '../../environments/environment';

export const cableConfig: CableDataAccessConfig = {
  production: environment.production,
  cableLogic_URI: environment.cableLogic_URI,
};
