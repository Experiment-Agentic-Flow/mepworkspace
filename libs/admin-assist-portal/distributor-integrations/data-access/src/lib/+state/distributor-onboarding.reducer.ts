import { Integration } from "../models/responses/integration.model";
import { Report } from "../models/responses/report.model";
import * as DistributorOnboardingActions from "./distributor-onboarding.actions";

export interface DistributorOnboardingState {
  integrations: Array<Integration> | null;
  integrationsReport: Array<Report> | null;
}

export const distributorOnboardingInitialState: DistributorOnboardingState = {
  integrations: null,
  integrationsReport: null
};

export function distributorOnboardingReducer(
  state = distributorOnboardingInitialState,
  action: DistributorOnboardingActions.DistributorOnboardingActionsUnion
): DistributorOnboardingState {
  switch (action.type) {
    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrations:
      return {
        ...state,
        integrations: null
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationsSuccess:
      return {
        ...state,
        integrations: action.integrations
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationsFailure:
      return {
        ...state,
        integrations: null
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.GenerateIntegrationsReport:
      return {
        ...state,
        integrationsReport: null
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.GenerateIntegrationsReportSuccess:
      return {
        ...state,
        integrationsReport: action.report
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.GenerateIntegrationsReportFailure:
      return {
        ...state,
        integrationsReport: null
      };

    default:
      return state;
  }
}