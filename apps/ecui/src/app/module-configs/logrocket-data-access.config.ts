import { LogRocketDataAccessConfig } from '@hcworkspace/shared/platform/logrocket/data-access';
import { environment } from '../../environments/environment';

export const logrocketDataAccessConfig: LogRocketDataAccessConfig = {
  logRocketKey: environment.logRocketProjectId,
};
