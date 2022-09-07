import { Injectable } from '@angular/core';

@Injectable()
export class TakeoffOrchestratorConfig {
  takeoffSagaHubConfig: { hubName: string; url: string };
  takeoffOrchestratorURI: string;
}
