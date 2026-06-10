import { Integration } from "../models/responses/integration.model";
import { LoadIntegrations, LoadIntegrationsFailure, LoadIntegrationsSuccess } from "./distributor-onboarding.actions";
import { distributorOnboardingInitialState, distributorOnboardingReducer, DistributorOnboardingState } from "./distributor-onboarding.reducer";

describe('Distributor Onboarding Reducer', () => {
  let mockIntegrations = [
    {
      integrationId: 'integration-123',
      distributorId: '123',
      distributorName: 'Test Distributor 1',
      tsDistributorId: 123,
      status: 'Active',
      type: 'Type A',
      currentTransitionStatus: 'Completed',
    } as Integration,
    {
      integrationId: 'integration-456',
      distributorId: '456',
      distributorName: 'Test Distributor 2',
      tsDistributorId: 456,
      status: 'Active',
      type: 'Type B',
      currentTransitionStatus: 'In Progress',
    } as Integration,
  ] as Array<Integration>;

  class FakeState implements DistributorOnboardingState {
    integrations: Array<Integration> | null = null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = distributorOnboardingReducer(undefined, action);

    expect(newState).toEqual(distributorOnboardingInitialState);
  });

  it('should clear the integrations array in state if the LoadIntegrations action is dispatched', () => {
    const fake = new FakeState();
    fake.integrations = mockIntegrations;

    const action = new LoadIntegrations();
    const newState = distributorOnboardingReducer(fake, action);

    expect(newState.integrations).toEqual(null);
  });

  it('should set the integrations array in state if the LoadIntegrationsSuccess action is dispatched', () => {
    const initial = distributorOnboardingInitialState;
    const action = new LoadIntegrationsSuccess(mockIntegrations);
    const newState = distributorOnboardingReducer(initial, action);

    expect(newState.integrations).toEqual(mockIntegrations);
  });

  it('should clear the integrations array in state if the LoadIntegrationsFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.integrations = mockIntegrations;

    const action = new LoadIntegrationsFailure(null);
    const newState = distributorOnboardingReducer(fake, action);

    expect(newState.integrations).toEqual(null);
  });
});