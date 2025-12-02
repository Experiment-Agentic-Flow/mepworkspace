import { Observable } from 'rxjs';
import { CompanySearchResults, CompanySummary, SearchDistributorBranches } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract isSearchDistributorBranchesFailure$: Observable<void>;
  abstract companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;

  abstract searchDistributorBranches(request: SearchDistributorBranches);
}