import { DistributorFilesConfig } from '@hcworkspace/shared/content/distributor/management/data-access';
import { environment } from '../../environments/environment';

export const distributorFilesConfig: DistributorFilesConfig = {
  distributorFilesURI: environment.distributorFilesURI,
};
