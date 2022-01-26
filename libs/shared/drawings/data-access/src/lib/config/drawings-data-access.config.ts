import { Injectable } from "@angular/core";

@Injectable()
export class DrawingsDataAccessConfig {
  production: boolean;
  drawingsURI: string;
  drawingsConvertURI: string;
  drawingsConvertServerlessURI: string;
  drawingScalesURI: string; //temp till we find a home for scales
  azureSignalRConnectionInfoURI: string;
  annotationsURI: string;
  trimbleConversionURI: string;
  trimbleNotificationsURI: string;
}
