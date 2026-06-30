import { Injectable, inject } from '@angular/core';

@Injectable()
export class Viewer3DDataAccessConfig {
  corsaApiUrl: string = '';
  remoteEntry: string = '';
}
