import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { adminAssistQuery } from "./admin-assist.selector";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistActionTypes, LoadCompanyDetail, LoadDistributorSummary, ExtractReport, ResetSearchRequestCache, ResetSearchResultsCache, SearchDistributorBranches } from "./admin-assist.actions";
import { Actions, ofType } from "@ngrx/effects";
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from "../../models/admin-assist-service/requests/search-distributor-branches.model";
import { ExtractReport as ExtractReportRequest } from "../../models/admin-assist-service/requests/extract-report.model";

@Injectable({
  providedIn: 'root',
})
export class AdminAssistFacade {
  companyDetail$ = this.store.select(adminAssistQuery.getCompanyDetail);
  distributorSummary$ = this.store.select(adminAssistQuery.getDistributorSummary);
  reportResults$ = this.store.select(adminAssistQuery.getReportResults);
  integratedDistributorsResult$ = this.store.select(adminAssistQuery.getIntegratedDistributorsResult);
  companySearchRequest$ = this.store.select(adminAssistQuery.getCompanySearchRequest);
  companySearchResults$ = this.store.select(adminAssistQuery.getCompanySearchResults);
  isLoadCompanyDetailFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadCompanyDetailFailure));
  isLoadDistributorSummaryFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadDistributorSummaryFailure));
  isSearchDistributorBranchesFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.SearchDistributorBranchesFailure));
  isExtractReportFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.ExtractReportFailure));

  constructor(private store: Store<{ state: AdminAssistState }>, private actions$: Actions) {}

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

  searchDistributorBranches(request: SearchDistributorBranchesRequest) {
    this.store.dispatch(new SearchDistributorBranches(request));
  }
}
