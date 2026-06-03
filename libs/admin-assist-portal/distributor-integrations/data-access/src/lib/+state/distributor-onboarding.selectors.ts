import { createFeatureSelector, createSelector } from "@ngrx/store";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { AdminAssistPortalConstants } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants";

const getDistributorOnboardingState = createFeatureSelector<DistributorOnboardingState>(AdminAssistPortalConstants.DISTRIBUTOR_ONBOARDING_FEATURE_KEY);

const getIntegrations = createSelector(getDistributorOnboardingState, (state: DistributorOnboardingState) => state.integrations);
const getIntegrationsReport = createSelector(getDistributorOnboardingState, (state: DistributorOnboardingState) => state.integrationsReport);

export const distributorOnboardingQuery = {
  getIntegrations,
  getIntegrationsReport
};