import { LoadDataAccessConfig } from '../../../../../libs/electricaldomain/load/data-access/src/lib/config/load.config';

import { environment } from '../../environments/environment';

export const loadConfig: LoadDataAccessConfig = {
  production: environment.production,
  loadLogic_URI: environment.loadLogic_URI,
};
