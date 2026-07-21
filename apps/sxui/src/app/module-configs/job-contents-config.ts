import { JobContentsConfig } from '@hcworkspace/sxui/procurement-projects/data-access';
import { environment } from '../../environments/environment';

export const jobContentsConfig: JobContentsConfig = {
  jobContentURI: environment.jobContentUrl,
  modelItemURI: environment.modelItemUrl,
};
