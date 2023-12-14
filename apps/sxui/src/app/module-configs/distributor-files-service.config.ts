import { DistributorFilesDataAccessConfig } from '@hcworkspace/sxui/manage-contractors/data-access';
import { environment } from '../../environments/environment';

export const distributorFilesServiceConfig: DistributorFilesDataAccessConfig = {
  distributorFilesServiceURI: environment.distributorFilesServiceURI
};
