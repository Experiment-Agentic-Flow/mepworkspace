import { DistributorsSummary } from "../../models/distributors-summary.model";
import * as AdminAssistActions from "./admin-assist.actions";

export const ADMIN_ASSIST_FEATURE_KEY = 'adminAssist';

export interface AdminAssistState {
  distributorsSummary: DistributorsSummary | null;
}

export const adminAssistInitialState: AdminAssistState = {
  distributorsSummary: null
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

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorsSummarySuccess:
      return {
        ...state,
        distributorsSummary: action.distributorsSummary
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorsSummaryFailure:
      return {
        ...state,
        distributorsSummary: null
      };
      
    default:
      return state;
  }
}