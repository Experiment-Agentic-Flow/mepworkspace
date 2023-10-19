import { Injectable } from '@angular/core';

@Injectable()
export class CopyJobOrchestratorConfig {
  copyJobSagaHubConfig: { hubName: string; url: string };
  copyJobOrchestratorURI: string;
}
