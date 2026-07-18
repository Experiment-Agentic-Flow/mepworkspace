import { Region } from '@hcworkspace/shared/application-settings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { createAction, props } from '@ngrx/store';

export const loadInitialFeatureFlags = createAction(
  '[Feature Flags] Load Initial Feature Flags',
  props<{ applicationSpecificFeatureFlags: string[] }>()
);
export const loadInitialFeatureFlagsSuccess = createAction(
  '[Feature Flags] Load Initial Feature Flags Success',
  props<{ flags: FeatureToggleData }>()
);
export const loadFeatureFlagsByGroup = createAction(
  '[Feature Flags] Load Feature Flags By Group',
  props<{ region: Region; applicationSpecificFeatureFlags: string[] }>()
);
export const loadFeatureFlagsByGroups = createAction(
  '[Feature Flags] Load Feature Flags By Groups',
  props<{ groups: string[]; applicationSpecificFeatureFlags: string[] }>()
);
export const loadFeatureFlagsByGroupSuccess = createAction(
  '[Feature Flags] Load Feature Flags By Group Success',
  props<{ flags: FeatureToggleData }>()
);
export const loadFeatureFlagsFailure = createAction(
  '[Feature Flags] Load Feature Flags Failure',
  props<{ error: any }>()
);

export const checkFlagAvailability = createAction('[Feature Flags] Check Flag Availability');
export const checkFlagAvailabilitySuccess = createAction(
  '[Feature Flags] Check Flag Availability Success',
  props<{ isAvailable: boolean }>()
);
