import { Observable } from 'rxjs';
import { CompanyDetail, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract companyDetail$ : Observable<CompanyDetail>;
  abstract isLoadCompanyDetailFailure$: Observable<void>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract getCompanyDetail(companyId: string);
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
}