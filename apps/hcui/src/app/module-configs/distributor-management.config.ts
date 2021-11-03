import { environment } from '../../environments/environment';
import { DistributorManagementConfig } from '@hcworkspace/shared/content/distributor/management/data-access';

export const distributorManagementConfig: DistributorManagementConfig = {
  distributorManagementURI: environment.distributorManagementURI,
};
