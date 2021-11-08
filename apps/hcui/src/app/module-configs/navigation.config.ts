import { NavigationConfig } from '@hcworkspace/shared/navigation/data-access';
import { environment } from '../../environments/environment';

export const navigationConfig: NavigationConfig = {
  isDevelopment: environment.type === 'dev',
  mcaaPageRoute: 'mcaaauthentication',
  mcaaPageReloadRoute: 'mcaareload',
};
