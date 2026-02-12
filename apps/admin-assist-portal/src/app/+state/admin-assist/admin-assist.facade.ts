import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { adminAssistQuery } from "./admin-assist.selector";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistActionTypes, LoadCompanyDetail, LoadDistributorSummary, ResetSearchRequestCache, ResetSearchResultsCache, SearchDistributorBranches } from "./admin-assist.actions";
import { Actions, ofType } from "@ngrx/effects";
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from "../../models/admin-assist-service/requests/search-distributor-branches.model";

@Injectable({
  providedIn: 'root',
})
export class AdminAssistFacade {
  companyDetail$ = this.store.select(adminAssistQuery.getCompanyDetail);
  distributorSummary$ = this.store.select(adminAssistQuery.getDistributorSummary);
  companySearchRequest$ = this.store.select(adminAssistQuery.getCompanySearchRequest);
  companySearchResults$ = this.store.select(adminAssistQuery.getCompanySearchResults);
  isLoadCompanyDetailFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadCompanyDetailFailure));
  isLoadDistributorSummaryFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadDistributorSummaryFailure));
  isSearchDistributorBranchesFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.SearchDistributorBranchesFailure));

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

  searchDistributorBranches(request: SearchDistributorBranchesRequest) {
    this.store.dispatch(new SearchDistributorBranches(request));
  }
}