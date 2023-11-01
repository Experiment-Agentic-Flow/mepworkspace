import { DrawingsDataAccessConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { environment } from '../../environments/environment';

export const drawingsConfig: DrawingsDataAccessConfig = {
  production: environment.production,
  drawingsURI: environment.drawingsURI,
  drawingsConvertServerlessURI: environment.drawingConvertServerlessURI,
  drawingScalesURI: environment.drawingScalesURI,
  azureSignalRConnectionInfoURI: environment.azureSignalRConnectionInfoURI,
  annotationsURI: environment.annotationsURI,
  trimbleConversionURI: environment.trimbleConversionURI,
  trimbleNotificationsURI: environment.trimbleNotificationsURI,
  connectURI: environment.connectURI,
};
