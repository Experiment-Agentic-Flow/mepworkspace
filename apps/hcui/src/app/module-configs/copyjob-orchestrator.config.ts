import { CopyJobOrchestratorConfig } from '@hcworkspace/hcui/estimates/data-access';
import { environment } from '../../environments/environment';

export const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = {
    copyJobSagaHubConfig: environment.copyJobSagaHubConfig,
    copyJobOrchestratorURI: environment.copyJobOrchestratorURI,
};
