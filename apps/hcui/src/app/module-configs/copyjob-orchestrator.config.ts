import { CopyJobOrchestratorConfig } from '@hcworkspace/hcui/estimates/data-access';
import { environment } from '../../environments/environment';

export const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = {
    coyJobSagaHubConfig: environment.coyJobSagaHubConfig,
    copyJobOrchestratorURI: environment.copyJobOrchestratorURI,
};