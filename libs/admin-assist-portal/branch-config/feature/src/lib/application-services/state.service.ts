import { Observable } from 'rxjs';
import { CompanyDetail } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract companyDetail$ : Observable<CompanyDetail>;
  abstract isLoadCompanyDetailFailure$: Observable<void>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract getCompanyDetail(companyId: string);
}