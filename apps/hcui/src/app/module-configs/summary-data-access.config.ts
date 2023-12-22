import { SummaryDataAccessConfig } from '@hcworkspace/hcui/summary/data-access';

import { environment } from '../../environments/environment';

export const summaryConfig: SummaryDataAccessConfig = {
  contentProcurementManagerURI: environment.contentProcurementManagerURI,
  pricingUpdateHubConfig: environment.pricingUpdateHubConfig
};
