import { Injectable } from '@angular/core';

@Injectable()
export class DrawingsDataAccessConfig {
  production: boolean;
  azureSignalRConnectionInfoURI: string;
  trimbleNotificationsURI: string;
}
