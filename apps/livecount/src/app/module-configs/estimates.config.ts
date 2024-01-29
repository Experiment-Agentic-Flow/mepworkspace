import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { environment } from '../../environments/environment';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  copyJobOrchestratorURI: COPYJOB_ORCHESTRATOR_URI_BASE,
  estimateDataURI: environment.estimateDataURI,
  estimateDataURIV2: environment.estimateDataURIV2,
  drawingsURI: environment.drawingsURI,
  applicationId: environment.applicationId,
  licenseFeatures: environment.licenseFeatures,
};
