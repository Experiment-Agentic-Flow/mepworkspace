import { DrawingsDataAccessConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { environment } from '../../environments/environment';

export const drawingsConfig: DrawingsDataAccessConfig = {
  production: environment.production,
  drawingsURI: '',
  drawingsConvertServerlessURI: '',
  drawingScalesURI: '',
  azureSignalRConnectionInfoURI:'',
  annotationsURI: environment.annotationsURI,
  trimbleConversionURI:'',
  trimbleNotificationsURI:'',
  connectURI: '',
};
