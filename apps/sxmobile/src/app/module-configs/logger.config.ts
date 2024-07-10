import { LoggerConfig } from '@hcworkspace/shared/legacy/logger';
import { environment } from '../../environments/environment';

export const loggerConfig: LoggerConfig = {
  production: environment.production,
  loggerURI: environment.loggerURI,
  showToasts: environment.showToasts,
};
