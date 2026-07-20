import { Observable } from 'rxjs';
import {
  CompanySearchResults,
  CompanySummary,
  CreateIntegration,
  SearchDistributorBranches,
  ToastMessageConfig,
  UserProfile,
} from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract isCreateIntegrationFailure$: Observable<void>;
  abstract isCreateIntegrationSuccess$: Observable<void>;
  abstract isSearchDistributorBranchesFailure$: Observable<void>;
  abstract companySearchRequest$: Observable<SearchDistributorBranches>;
  abstract companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;
  abstract openCreateIntegrationModal$: Observable<{ company: CompanySummary }>;
  abstract userProfile$: Observable<UserProfile>;

  abstract createIntegration(request: CreateIntegration);
  abstract openCreateIntegrationModal(company: CompanySummary);
  abstract resetSearchResultsCache();
  abstract resetSearchRequestCache();
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
  abstract searchDistributorBranches(request: SearchDistributorBranches);
}
