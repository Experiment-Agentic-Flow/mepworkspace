import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { environment } from '../../environments/environment';

export const mepEmailConfig: MepEmailConfig = {
  mantaEmailServiceURI: environment.mantaEmailServiceURI,
};
