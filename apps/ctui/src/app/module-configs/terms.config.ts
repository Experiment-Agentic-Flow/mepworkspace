import { environment } from '../../environments/environment';
import { TermsConfig } from '@hcworkspace/shared/platform/terms-of-service/data-access';

export const termsConfig: TermsConfig = {
  termsURI: environment.termsURI,
  termsCommonTag: environment.termsCommonTag 
};
