import { environment } from '../../environments/environment';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';

export const costLibraryConfig: CostLibraryConfig = {
  costLibraryURI: environment.costLibraryURI
};
