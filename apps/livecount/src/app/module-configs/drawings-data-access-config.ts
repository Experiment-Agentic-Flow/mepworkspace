import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { environment } from '../../environments/environment';

export const drawingsConfig: DrawingsDataAccessConfig = {
  azureSignalRConnectionInfoURI: 'NOT_IMPLEMENTED_azureSignalRConnectionInfoURI',
  production: environment.production,
  drawingsURI: environment.drawingsURI,
  drawingsConvertURI: environment.drawingConvertURI,
  drawingsConvertServerlessURI: 'NOT_IMPLEMENTED_drawingsConvertServerlessURI',
  trimbleConversionURI: environment.trimbleConversionURI,
  trimbleNotificationsURI: environment.trimbleNotificationsURI,
  drawingScalesURI: environment.drawingScalesURI,
  annotationsURI: environment.annotationsURI
};
