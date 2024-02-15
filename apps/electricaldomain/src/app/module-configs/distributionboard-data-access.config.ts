import { CableDataAccessConfig } from '@hcworkspace/electricaldomain/distributionboard/data-access';

import { environment } from '../../environments/environment';

export const cableConfig: DistributionBoardAccessConfig = {
  production: environment.production,
  distributionBoardLogic_URI: environment.distributionboardLogic_URI
};