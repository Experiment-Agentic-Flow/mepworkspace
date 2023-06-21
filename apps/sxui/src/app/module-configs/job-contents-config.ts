import { JobContentsConfig } from '../../../../../libs/sxui/procurement-projects/data-access/src/lib/config/job-contents.config';
import { environment } from '../../environments/environment';

export const jobContentsConfig: JobContentsConfig = {
  jobContentURI: environment.jobContentUrl
};