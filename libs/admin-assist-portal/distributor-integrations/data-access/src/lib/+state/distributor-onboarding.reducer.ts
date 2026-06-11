import { Integration } from "../models/responses/integration.model";
import * as DistributorOnboardingActions from "./distributor-onboarding.actions";

export interface DistributorOnboardingState {
  integrations: Array<Integration> | null;
}

export const distributorOnboardingInitialState: DistributorOnboardingState = {
  integrations: null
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

    default:
      return state;
  }
}