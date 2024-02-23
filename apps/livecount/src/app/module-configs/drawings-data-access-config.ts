import { DrawingsDataAccessConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { environment } from '../../environments/environment';

export const drawingsConfig: DrawingsDataAccessConfig = {
  azureSignalRConnectionInfoURI: 'NOT_IMPLEMENTED_azureSignalRConnectionInfoURI',
  production: environment.production,
  drawingsConvertServerlessURI: 'NOT_IMPLEMENTED_drawingsConvertServerlessURI',
  trimbleConversionURI: environment.trimbleConversionURI,
  trimbleNotificationsURI: environment.trimbleNotificationsURI,
};
