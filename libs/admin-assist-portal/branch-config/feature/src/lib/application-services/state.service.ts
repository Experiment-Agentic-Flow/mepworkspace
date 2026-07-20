import { Observable } from 'rxjs';
import {
  CompanyDetail,
  DistributorErpRegistration,
  ToastMessageConfig,
  UserProfile,
} from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract companyDetail$: Observable<CompanyDetail>;
  abstract distributorErpRegistration$: Observable<DistributorErpRegistration>;
  abstract userProfile$: Observable<UserProfile>;

  abstract isLoadCompanyDetailFailure$: Observable<void>;
  abstract isLoadDistributorErpRegistrationFailure$: Observable<void>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract getCompanyDetail(companyId: string);
  abstract getDistributorErpRegistration(distributorId: string);
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
}
