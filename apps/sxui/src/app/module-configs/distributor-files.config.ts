import {
  DistributorFilesConfig
} from 'libs/sxui/manage-contractors/data-access/src/lib/config/distributor-files.config';
import { environment } from '../../environments/environment';

export const distributorFilesConfig: DistributorFilesConfig = {
  distributorFilesURI: environment.distributorFilesURI,
};
