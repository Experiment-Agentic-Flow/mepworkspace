import { createFeatureSelector } from "@ngrx/store";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { AdminAssistPortalConstants } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants";

const getDistributorOnboardingState = createFeatureSelector<DistributorOnboardingState>(AdminAssistPortalConstants.DISTRIBUTOR_ONBOARDING_FEATURE_KEY);