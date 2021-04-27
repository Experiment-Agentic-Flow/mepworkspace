import { DirectCostsConfig } from '@hcworkspace/hcui/direct-costs/data-access';
import { environment } from '../../environments/environment';

export const directCostsConfig: DirectCostsConfig = {
  directCostURI: environment.directCostURI,
};
