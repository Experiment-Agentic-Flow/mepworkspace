import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

export const estimatesConfig: EstimatesConfig = {
  copyJobOrchestratorURI: COPYJOB_ORCHESTRATOR_URI_BASE,
  estimateDataURI: environment.estimateDataURI,
  estimateDataURIV2: environment.estimateDataURIV2,
  drawingsURI: environment.drawingsURI,
  applicationId: environment.applicationId,
};
