import * as DistributorOnboardingActions from './distributor-onboarding.actions';

describe('Distributor Onboarding Actions', () => {
  it('should return open modal action', () => {
    const action = new DistributorOnboardingActions.OpenCreateIntegrationModal(undefined);
    expect(action.type).toEqual('[Distributor Onboarding] Open Create Integration Modal');
  });

  it('should return create integration action', () => {
    const action = new DistributorOnboardingActions.CreateIntegration(undefined);
    expect(action.type).toEqual('[Distributor Onboarding] Create Integration');
  });

  it('should return create integration success action', () => {
    const action = new DistributorOnboardingActions.CreateIntegrationSuccess(undefined);
    expect(action.type).toEqual('[Distributor Onboarding] Create Integration Success');
  });

  it('should return create integration failure action', () => {
    const action = new DistributorOnboardingActions.CreateIntegrationFailure(undefined);
    expect(action.type).toEqual('[Distributor Onboarding] Create Integration Failure');
  });
});
