import { TakeoffOrchestratorConfig } from '@hcworkspace/hcui/takeoff-orchestrator/data-access';
import { environment } from '../../environments/environment';

export const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = {
  takeoffSagaHubConfig: environment.takeoffSagaHubConfig,
  takeoffOrchestratorURI: environment.takeoffOrchestratorURI,
};
