import { NavigationConfig } from '@hcworkspace/shared/application/shell/data-access';
import { environment } from '../../environments/environment';

export const navigationConfig: NavigationConfig = {
  isDevelopment: environment.envType === 'dev',
};
