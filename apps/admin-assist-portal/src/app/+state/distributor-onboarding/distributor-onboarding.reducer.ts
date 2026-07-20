import { IntegrationCreated } from '../../models/distributor-onboarding-service/responses/integration-created.model';
import * as DistributorOnboardingActions from './distributor-onboarding.actions';

export interface DistributorOnboardingState {
  integrationCreated: IntegrationCreated | null;
}

export const distributorOnboardingInitialState: DistributorOnboardingState = {
  integrationCreated: null,
};

export function distributorOnboardingReducer(
  state = distributorOnboardingInitialState,
  action: DistributorOnboardingActions.DistributorOnboardingActionsUnion
): DistributorOnboardingState {
  switch (action.type) {
    case DistributorOnboardingActions.DistributorOnboardingActionTypes.CreateIntegrationSuccess:
      return {
        ...state,
        integrationCreated: action.integrationCreated,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.CreateIntegrationFailure:
      return {
        ...state,
        integrationCreated: null,
      };

    default:
      return state;
  }
}
