import { DistributorConfig } from '@hcworkspace/shared/content/distributor/management/data-access';
import { environment } from '../../environments/environment';

export const distributorConfig: DistributorConfig = {
  distributorURI: environment.distributorURI,
};
