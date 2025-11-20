import { CompanySearchResults } from "../../models/responses/company-search-results.model";
import { CompanySummary } from "../../models/responses/company-summary.model";
import { DistributorSummary } from "../../models/responses/distributor-summary.model";
import * as AdminAssistActions from "./admin-assist.actions";

export const ADMIN_ASSIST_FEATURE_KEY = 'adminAssist';

export interface AdminAssistState {
  distributorSummary: DistributorSummary | null;
  companySearchResults: CompanySearchResults<CompanySummary> | null;
}

export const adminAssistInitialState: AdminAssistState = {
  distributorSummary: null,
  companySearchResults: null
};

export function adminAssistReducer(
  state = adminAssistInitialState,
  action: AdminAssistActions.AdminAssistActionsUnion
): AdminAssistState {
  switch (action.type) {
    case AdminAssistActions.AdminAssistActionTypes.ResetDistributorsSummaryCache:
      return {
        ...state,
        distributorsSummary: null
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorSummarySuccess:
      return {
        ...state,
        distributorSummary: action.distributorSummary
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorSummaryFailure:
      return {
        ...state,
        distributorSummary: null
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranches:
      return {
        ...state,
        companySearchResults: undefined
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranchesSuccess:
      return {
        ...state,
        companySearchResults: action.companySearchResults
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranchesFailure:
      return {
        ...state,
        companySearchResults: null
      };
      
    default:
      return state;
  }
}