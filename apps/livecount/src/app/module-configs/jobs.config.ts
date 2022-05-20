
import { environment } from '../../environments/environment';
import { LivecountJobsConfig } from '@hcworkspace/livecount/jobs/data-access';

export const jobsConfig: LivecountJobsConfig = {
  copyJobOrchestratorURI: environment.copyJobOrchestratorURI
};
