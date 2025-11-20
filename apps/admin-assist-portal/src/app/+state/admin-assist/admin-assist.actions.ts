import { Action } from "@ngrx/store";
import { DistributorSummary } from "../../models/responses/distributor-summary.model";
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from "../../models/requests/search-distributor-branches.model";
import { CompanySearchResults } from "../../models/responses/company-search-results.model";
import { CompanySummary } from "../../models/responses/company-summary.model";

export enum AdminAssistActionTypes {
  ResetDistributorsSummaryCache = '[Admin Assist] Reset Distributors Summary Cache',
  LoadDistributorsSummary = '[Admin Assist] Load Distributors Summary',
  LoadDistributorsSummarySuccess = '[Admin Assist] Load Distributors Summary Success',
  LoadDistributorsSummaryFailure = '[Admin Assist] Load Distributors Summary Failure',
}

export class ResetDistributorsSummaryCache implements Action {
  readonly type = AdminAssistActionTypes.ResetDistributorsSummaryCache;
}

export class LoadDistributorsSummary implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorsSummary;
}

export class LoadDistributorSummarySuccess implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorSummarySuccess;
  constructor(public distributorSummary: DistributorSummary) {}
}

export class LoadDistributorSummaryFailure implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorSummaryFailure;
  constructor(public error: any) {}
}

export class SearchDistributorBranches implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranches;
  constructor(public request: SearchDistributorBranchesRequest) {}
}

export class SearchDistributorBranchesSuccess implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranchesSuccess;
  constructor(public companySearchResults: CompanySearchResults<CompanySummary>) {}
}

export class SearchDistributorBranchesFailure implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranchesFailure;
  constructor(public error: any) {}
}

export type AdminAssistActionsUnion =
  | ResetDistributorsSummaryCache
  | LoadDistributorsSummary
  | LoadDistributorsSummarySuccess
  | LoadDistributorsSummaryFailure;
