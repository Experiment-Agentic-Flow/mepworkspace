import { Injectable } from '@angular/core';

@Injectable()
export class DrawingsDataAccessConfig {
  production: boolean;
  drawingsURI: string;
  drawingsConvertServerlessURI: string;
  azureSignalRConnectionInfoURI: string;
  annotationsURI: string;
  trimbleConversionURI: string;
  trimbleNotificationsURI: string;
  connectURI: string;
}
