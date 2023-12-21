import { environment } from '../../environments/environment';
import { TermsConfig } from '@hcworkspace/shared/platform/terms-of-service/data-access';

export const termsConfig: TermsConfig = {
  termsCommonTag: environment.termsCommonTag
};
