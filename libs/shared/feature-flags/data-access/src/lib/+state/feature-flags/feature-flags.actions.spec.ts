import * as FeatureFlagsActions from './feature-flags.actions';

describe('Feature Flags Actions', () => {
  it('should return loadInitialFeatureFlags action', () => {
    expect(FeatureFlagsActions.loadInitialFeatureFlags.type).toBe('[Feature Flags] Load Initial Feature Flags');
  });

  it('should return loadInitialFeatureFlagsSuccess action', () => {
    expect(FeatureFlagsActions.loadInitialFeatureFlagsSuccess.type).toBe(
      '[Feature Flags] Load Initial Feature Flags Success'
    );
  });

  it('should return loadFeatureFlagsByGroup action', () => {
    expect(FeatureFlagsActions.loadFeatureFlagsByGroup.type).toBe('[Feature Flags] Load Feature Flags By Group');
  });

  it('should return loadFeatureFlagsByGroups action', () => {
    expect(FeatureFlagsActions.loadFeatureFlagsByGroups.type).toBe('[Feature Flags] Load Feature Flags By Groups');
  });

  it('should return loadFeatureFlagsByGroupSuccess action', () => {
    expect(FeatureFlagsActions.loadFeatureFlagsByGroupSuccess.type).toBe(
      '[Feature Flags] Load Feature Flags By Group Success'
    );
  });

  it('should return loadFeatureFlagsFailure action', () => {
    expect(FeatureFlagsActions.loadFeatureFlagsFailure.type).toBe('[Feature Flags] Load Feature Flags Failure');
  });

  it('should return checkFlagAvailability action', () => {
    expect(FeatureFlagsActions.checkFlagAvailability.type).toBe('[Feature Flags] Check Flag Availability');
  });

  it('should return checkFlagAvailabilitySuccess action', () => {
    expect(FeatureFlagsActions.checkFlagAvailabilitySuccess.type).toBe(
      '[Feature Flags] Check Flag Availability Success'
    );
  });
});
