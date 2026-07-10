import { Injectable } from '@angular/core';

@Injectable()
export class ProjectModelsDataAccessConfig {
  corsaApiUrl: string = '';
  modelSyncHubName: string = 'ModelsHub';
  modelSyncHubUrl: string = '';
}
