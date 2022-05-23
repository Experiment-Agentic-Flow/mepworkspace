import { DataSharingConfig } from '@hcworkspace/shared/data-sharing/util';
import { environment } from 'apps/analytics-portal/src/environments/environment';

export const dataSharingConfig: DataSharingConfig = {
  profilesBaseUrl: environment.profilesBaseUrl,
  acceptedConsentTrn: environment.acceptedConsentTrn,
  rejectedConsentTrn: environment.rejectedConsentTrn
};
