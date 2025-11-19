import { Action } from "@ngrx/store";
import { DistributorsSummary } from "../../models/distributors-summary.model";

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

export class LoadDistributorsSummarySuccess implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorsSummarySuccess;
  constructor(public distributorsSummary: DistributorsSummary) {}
}

export class LoadDistributorsSummaryFailure implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorsSummaryFailure;
  constructor(public error: any) {}
}

export type AdminAssistActionsUnion =
  | ResetDistributorsSummaryCache
  | LoadDistributorsSummary
  | LoadDistributorsSummarySuccess
  | LoadDistributorsSummaryFailure;