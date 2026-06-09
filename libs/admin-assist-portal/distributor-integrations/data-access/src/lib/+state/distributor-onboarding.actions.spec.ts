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
});