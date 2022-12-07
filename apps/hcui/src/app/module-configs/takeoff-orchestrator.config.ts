import { TakeoffOrchestratorConfig } from '@hcworkspace/takeoff/orchestrator/data-access';
import { environment } from '../../environments/environment';

export const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = {
  takeoffSagaHubConfig: environment.takeoffSagaHubConfig,
  takeoffOrchestratorURI: environment.takeoffOrchestratorURI,
};
