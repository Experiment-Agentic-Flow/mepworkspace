import { IntegrationCreated } from '../../models/distributor-onboarding-service/responses/integration-created.model';
import { CreateIntegrationFailure, CreateIntegrationSuccess } from './distributor-onboarding.actions';
import {
  distributorOnboardingInitialState,
  distributorOnboardingReducer,
  DistributorOnboardingState,
} from './distributor-onboarding.reducer';

describe('DistributorOnboardingReducer', () => {
  const mockIntegrationCreated = {
    integrationId: '12345',
  } as IntegrationCreated;

  class FakeState implements DistributorOnboardingState {
    integrationCreated: IntegrationCreated | null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = distributorOnboardingReducer(undefined, action);

    expect(newState).toEqual(distributorOnboardingInitialState);
  });

  it('should set the integrationCreated object in state if the CreateIntegrationSuccess action is dispatched', () => {
    const initial = distributorOnboardingInitialState;
    const action = new CreateIntegrationSuccess(mockIntegrationCreated);
    const newState = distributorOnboardingReducer(initial, action);

    expect(newState.integrationCreated).toEqual(mockIntegrationCreated);
  });

  it('should clear the integrationCreated object in state if the CreateIntegrationFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.integrationCreated = mockIntegrationCreated;

    const action = new CreateIntegrationFailure(null);
    const newState = distributorOnboardingReducer(fake, action);

    expect(newState.integrationCreated).toEqual(null);
  });
});
