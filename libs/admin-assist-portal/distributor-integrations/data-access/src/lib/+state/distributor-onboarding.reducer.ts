import { Activity } from '../models/responses/activity.model';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { Integration } from '../models/responses/integration.model';
import * as DistributorOnboardingActions from './distributor-onboarding.actions';

export interface DistributorOnboardingState {
  integrations: Array<Integration> | null;
  integrationDetails: IntegrationDetails | null;
  activities: Array<Activity> | null;
}

export const distributorOnboardingInitialState: DistributorOnboardingState = {
  integrations: null,
  integrationDetails: null,
  activities: null,
};

export function distributorOnboardingReducer(
  state = distributorOnboardingInitialState,
  action: DistributorOnboardingActions.DistributorOnboardingActionsUnion
): DistributorOnboardingState {
  switch (action.type) {
    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrations:
      return {
        ...state,
        integrations: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationsSuccess:
      return {
        ...state,
        integrations: action.integrations,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationsFailure:
      return {
        ...state,
        integrations: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationDetails:
      return {
        ...state,
        integrationDetails: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationDetailsSuccess:
      return {
        ...state,
        integrationDetails: action.integrationDetails,
        integrations: state.integrations?.map((integration) =>
          integration.integrationId === action.integrationDetails.integrationId
            ? {
                ...integration,
                currentTransitionStatus: action.integrationDetails.currentTransitionStatus,
                status: action.integrationDetails.status,
              }
            : integration
        ),
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadIntegrationDetailsFailure:
      return {
        ...state,
        integrationDetails: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadActivities:
      return {
        ...state,
        activities: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadActivitiesSuccess:
      return {
        ...state,
        activities: action.activities,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.LoadActivitiesFailure:
      return {
        ...state,
        activities: null,
      };

    case DistributorOnboardingActions.DistributorOnboardingActionTypes.ClearCache:
      return {
        ...state,
        integrationDetails: null,
        activities: null,
        integrations: null,
      };

    default:
      return state;
  }
}
