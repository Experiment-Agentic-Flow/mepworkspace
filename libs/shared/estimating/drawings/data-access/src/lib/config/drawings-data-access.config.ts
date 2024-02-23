import { Injectable } from '@angular/core';

@Injectable()
export class DrawingsDataAccessConfig {
  production: boolean;
  drawingsConvertServerlessURI: string;
  azureSignalRConnectionInfoURI: string;
  trimbleConversionURI: string;
  trimbleNotificationsURI: string;
}
