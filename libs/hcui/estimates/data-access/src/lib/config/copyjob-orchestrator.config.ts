import { Injectable } from '@angular/core';

@Injectable()
export class CopyJobOrchestratorConfig {
  coyJobSagaHubConfig: { hubName: string; url: string };
  copyJobOrchestratorURI: string;
}