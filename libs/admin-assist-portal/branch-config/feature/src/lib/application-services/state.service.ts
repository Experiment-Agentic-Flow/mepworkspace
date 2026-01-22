import { Observable } from 'rxjs';
import { CompanyDetail } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract companyDetail$ : Observable<CompanyDetail>;
  abstract isLoadCompanyDetailFailure$: Observable<void>;

  abstract getCompanyDetail(companyId: string);
}