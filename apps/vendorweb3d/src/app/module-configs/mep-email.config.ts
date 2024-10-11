import { environment } from '../../environments/environment';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';

export const mepEmailConfig: MepEmailConfig = {
  mantaEmailServiceURI: environment.mantaEmailServiceURI,
};
