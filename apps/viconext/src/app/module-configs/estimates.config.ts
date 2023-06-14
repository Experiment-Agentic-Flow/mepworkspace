import { environment } from '../../environments/environment';
import { HcuiEstimatesConfig } from '@hcworkspace/hcui/estimates/data-access';

export const estimatesConfig: HcuiEstimatesConfig = {
  estimateDataURI:'',
  estimateURI:'',
  drawingsURI: '',
  systemURI: '', 
  takeoffV2_URI: 'environment.takeoffV2_URI',
  applicationId: environment.applicationId,
  licenseFeatures: [],
  estimateDataURIV2: ''
};
