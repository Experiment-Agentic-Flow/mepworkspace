import { DbDataAccessConfig } from '@hcworkspace/electricaldomain/distributionboard/data-access';

import { environment } from '../../environments/environment';

export const dbConfig: DbDataAccessConfig = {
  production: environment.production,
  distributionBoardLogic_URI: environment.distributionboardLogic_URI,
};
