import * as DistributorOnboardingActions from './distributor-onboarding.actions';

describe('Distributor Onboarding Actions', () => {
  it('should return load integrations action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrations();
    expect(action.type).toEqual('[Distributor Onboarding] Load Integrations');
  });

  it('should return load integrations success action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrationsSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Integrations Success');
  });

  it('should return load integrations failure action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrationsFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Integrations Failure');
  });

  it('should return load integration details action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrationDetails(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Integration Details');
  });

  it('should return load integration details success action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrationDetailsSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Integration Details Success');
  });

  it('should return load integration details failure action', () => {
    const action = new DistributorOnboardingActions.LoadIntegrationDetailsFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Integration Details Failure');
  });

  it('should return load activities action', () => {
    const action = new DistributorOnboardingActions.LoadActivities(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Activities');
  });

  it('should return load activities success action', () => {
    const action = new DistributorOnboardingActions.LoadActivitiesSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Activities Success');
  });

  it('should return load activities failure action', () => {
    const action = new DistributorOnboardingActions.LoadActivitiesFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Load Activities Failure');
  });

  it('should return add comment action', () => {
    const action = new DistributorOnboardingActions.AddComment(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Comment');
  });

  it('should return add comment success action', () => {
    const action = new DistributorOnboardingActions.AddCommentSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Comment Success');
  });

  it('should return add comment failure action', () => {
    const action = new DistributorOnboardingActions.AddCommentFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Comment Failure');
  });

  it('should return add transition action', () => {
    const action = new DistributorOnboardingActions.AddTransition(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition');
  });

  it('should return add transition success action', () => {
    const action = new DistributorOnboardingActions.AddTransitionSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition Success');
  });

  it('should return add transition failure action', () => {
    const action = new DistributorOnboardingActions.AddTransitionFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition Failure');
  });

  it('should return add transition step action', () => {
    const action = new DistributorOnboardingActions.AddTransitionStep(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition Step');
  });

  it('should return add transition step success action', () => {
    const action = new DistributorOnboardingActions.AddTransitionStepSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition Step Success');
  });

  it('should return add transition step failure action', () => {
    const action = new DistributorOnboardingActions.AddTransitionStepFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Add Transition Step Failure');
  });

  it('should return modify comment action', () => {
    const action = new DistributorOnboardingActions.ModifyComment(undefined as any, undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Comment');
  });

  it('should return modify comment success action', () => {
    const action = new DistributorOnboardingActions.ModifyCommentSuccess();
    expect(action.type).toEqual('[Distributor Onboarding] Modify Comment Success');
  });

  it('should return modify comment failure action', () => {
    const action = new DistributorOnboardingActions.ModifyCommentFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Comment Failure');
  });

  it('should return modify transition action', () => {
    const action = new DistributorOnboardingActions.ModifyTransition(undefined as any, undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition');
  });

  it('should return modify transition success action', () => {
    const action = new DistributorOnboardingActions.ModifyTransitionSuccess();
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition Success');
  });

  it('should return modify transition failure action', () => {
    const action = new DistributorOnboardingActions.ModifyTransitionFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition Failure');
  });

  it('should return modify transition step action', () => {
    const action = new DistributorOnboardingActions.ModifyTransitionStep(undefined as any, undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition Step');
  });

  it('should return modify transition step success action', () => {
    const action = new DistributorOnboardingActions.ModifyTransitionStepSuccess();
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition Step Success');
  });

  it('should return modify transition step failure action', () => {
    const action = new DistributorOnboardingActions.ModifyTransitionStepFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Modify Transition Step Failure');
  });

  it('should return generate integrations report action', () => {
    const action = new DistributorOnboardingActions.GenerateIntegrationsReport(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Generate Integrations Report');
  });

  it('should return generate integrations report success action', () => {
    const action = new DistributorOnboardingActions.GenerateIntegrationsReportSuccess(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Generate Integrations Report Success');
  });

  it('should return generate integrations report failure action', () => {
    const action = new DistributorOnboardingActions.GenerateIntegrationsReportFailure(undefined as any);
    expect(action.type).toEqual('[Distributor Onboarding] Generate Integrations Report Failure');
  });

  it('should return clear cache action', () => {
    const action = new DistributorOnboardingActions.ClearCache();
    expect(action.type).toEqual('[Distributor Onboarding] Clear Cache');
  });
});
