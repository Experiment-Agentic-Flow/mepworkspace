import { Observable } from 'rxjs';
import { CompanySearchResults, CompanySummary, SearchDistributorBranches, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract isSearchDistributorBranchesFailure$: Observable<void>;
  abstract companySearchRequest$: Observable<SearchDistributorBranches>;
  abstract companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;
  abstract openCreateIntegrationModal$ : Observable<{ company: CompanySummary }>;

  abstract openCreateIntegrationModal(company: CompanySummary);
  abstract resetSearchResultsCache();
  abstract resetSearchRequestCache();
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
  abstract searchDistributorBranches(request: SearchDistributorBranches);
}