import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { adminAssistQuery } from './admin-assist.selector';
import { AdminAssistState } from './admin-assist.reducer';
import {
  AdminAssistActionTypes,
  LoadCompanyDetail,
  LoadDistributorSummary,
  ExtractReport,
  ResetSearchRequestCache,
  ResetSearchResultsCache,
  SearchDistributorBranches,
  FilterIntegratedDistributors,
} from './admin-assist.actions';
import { Actions, ofType } from '@ngrx/effects';
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { ExtractReport as ExtractReportRequest } from '../../models/admin-assist-service/requests/extract-report.model';
import { IntegratedDistributorsFilters } from '../../models/admin-assist-service/responses/integrated-distributors-filter.model';

@Injectable({
  providedIn: 'root',
})
export class AdminAssistFacade {
  companyDetail$ = this.store.select(adminAssistQuery.getCompanyDetail);
  distributorSummary$ = this.store.select(adminAssistQuery.getDistributorSummary);
  filteredIntegratedDistributors$ = this.store.select(adminAssistQuery.getFilteredIntegratedDistributors);
  integratedDistributorsFilters$ = this.store.select(adminAssistQuery.getIntegratedDistributorsFilters);
  companySearchRequest$ = this.store.select(adminAssistQuery.getCompanySearchRequest);
  companySearchResults$ = this.store.select(adminAssistQuery.getCompanySearchResults);
  isLoadCompanyDetailFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadCompanyDetailFailure));
  isLoadDistributorSummaryFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadDistributorSummaryFailure));
  isSearchDistributorBranchesFailure$ = this.actions$.pipe(
    ofType(AdminAssistActionTypes.SearchDistributorBranchesFailure)
  );
  isExtractReportFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.ExtractReportFailure));

  constructor(
    private store: Store<{ state: AdminAssistState }>,
    private actions$: Actions
  ) {}

  resetSearchResultsCache() {
    this.store.dispatch(new ResetSearchResultsCache());
  }

  resetSearchRequestCache() {
    this.store.dispatch(new ResetSearchRequestCache());
  }

  getCompanyDetail(companyId: string) {
    this.store.dispatch(new LoadCompanyDetail(companyId));
  }

  getDistributorSummary() {
    this.store.dispatch(new LoadDistributorSummary());
  }

  extractReport(request: ExtractReportRequest) {
    this.store.dispatch(new ExtractReport(request));
  }

  filterIntegratedDistributors(filters: IntegratedDistributorsFilters | null) {
    this.store.dispatch(new FilterIntegratedDistributors(filters));
  }

  searchDistributorBranches(request: SearchDistributorBranchesRequest) {
    this.store.dispatch(new SearchDistributorBranches(request));
  }
}
