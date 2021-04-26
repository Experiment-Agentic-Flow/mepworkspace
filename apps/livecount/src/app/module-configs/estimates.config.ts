import { environment } from "../../environments/environment";
import { EstimatesConfig } from '@hcworkspace/hcui/estimates/data-access';

export const estimatesConfig: EstimatesConfig = {
  estimateURI: environment.estimateURI,
  drawingsURI: environment.drawingsURI,
  systemURI: 'environment.systemURI',
  takeoffV2_URI: 'environment.takeoffV2_URI',
  contractManagementURI: 'environment.contractManagementURI'
}