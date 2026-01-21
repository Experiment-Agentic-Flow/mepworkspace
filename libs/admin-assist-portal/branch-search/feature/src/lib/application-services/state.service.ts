import { Observable } from 'rxjs';
import { CompanySearchResults, CompanySummary, SearchDistributorBranches } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract isSearchDistributorBranchesFailure$: Observable<void>;
  abstract companySearchRequest$: Observable<SearchDistributorBranches>;
  abstract companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;

  abstract resetSearchResultsCache();
  abstract searchDistributorBranches(request: SearchDistributorBranches);
}