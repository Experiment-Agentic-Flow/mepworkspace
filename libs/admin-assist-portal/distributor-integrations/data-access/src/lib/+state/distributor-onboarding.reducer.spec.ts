import { IntegrationDetails } from "../models/responses/integration-details.model";
import { Integration } from "../models/responses/integration.model";
import { Transition } from "../models/responses/transition.model";
import { Comment } from "../models/responses/comment.model";
import { 
  ClearCache,
  LoadActivities, 
  LoadActivitiesFailure, 
  LoadActivitiesSuccess, 
  LoadIntegrationDetails, 
  LoadIntegrationDetailsFailure, 
  LoadIntegrationDetailsSuccess, 
  LoadIntegrations,
  LoadIntegrationsFailure, 
  LoadIntegrationsSuccess 
} from "./distributor-onboarding.actions";
import { distributorOnboardingInitialState, distributorOnboardingReducer, DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { Activity } from "../models/responses/activity.model";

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

  let mockIntegrationDetails = {
    integrationId: 'integration-123',
    distributorId: '123',
    distributorName: 'Test Distributor 1',
    tsDistributorId: 123,
    status: 'Active',
    type: 'Type A',
    currentTransitionStatus: 'Completed',
    lastAction: 'Integration Completed',
    lastActionBy: 'Admin User',
    lastActionDateTimeUtc: '2024-01-01T12:00:00Z',
    createdDateTimeUtc: '2023-12-01T08:00:00Z',
    isPending: false,
    isPaused: false,
    comments: [] as Array<Comment>,
    transitions: [] as Array<Transition>
  } as IntegrationDetails;

  let mockActivities = [
    {
      activityId: 'activity-123',
      transitionStatus: 'Completed',
      integrationStatus: 'Active',
      action: 'Integration Completed',
      actionBy: 'Admin User',
      actionDateTimeUtc: '2024-01-01T12:00:00Z'
    } as Activity,
  ] as Array<Activity>;

  class FakeState implements DistributorOnboardingState {
    integrations: Array<Integration> | null = null;
    integrationDetails: IntegrationDetails | null = null;
    activities: Array<Activity> | null = null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = distributorOnboardingReducer(undefined, action);

    expect(newState).toEqual(distributorOnboardingInitialState);
  });

  describe('Integrations', () => {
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

  describe('Activities', () => {
    it('should clear the activities array in state if the LoadActivities action is dispatched', () => {
      const fake = new FakeState();
      fake.activities = mockActivities;

      const action = new LoadActivities("123");
      const newState = distributorOnboardingReducer(fake, action);

      expect(newState.activities).toEqual(null);
    });

    it('should set the activities array in state if the LoadActivitiesSuccess action is dispatched', () => {
      const initial = distributorOnboardingInitialState;
      const action = new LoadActivitiesSuccess(mockActivities);
      const newState = distributorOnboardingReducer(initial, action);

      expect(newState.activities).toEqual(mockActivities);
    });

    it('should clear the activities array in state if the LoadActivitiesFailure action is dispatched', () => {
      const fake = new FakeState();
      fake.activities = mockActivities;

      const action = new LoadActivitiesFailure(null);
      const newState = distributorOnboardingReducer(fake, action);

      expect(newState.activities).toEqual(null);
    });
  });

  describe('Integration Details', () => {
    it('should clear the integration details object in state if the LoadIntegrationDetails action is dispatched', () => {
      const fake = new FakeState();
      fake.integrationDetails = mockIntegrationDetails;
    
      const action = new LoadIntegrationDetails("123");
      const newState = distributorOnboardingReducer(fake, action);
    
      expect(newState.integrationDetails).toEqual(null);
    });
  
    it('should set the integration details object in state if the LoadIntegrationDetailsSuccess action is dispatched', () => {
      const initial = distributorOnboardingInitialState;
      const action = new LoadIntegrationDetailsSuccess(mockIntegrationDetails);
      const newState = distributorOnboardingReducer(initial, action);
    
      expect(newState.integrationDetails).toEqual(mockIntegrationDetails);
    });

    it('should update the integrations array in state if the LoadIntegrationDetailsSuccess action is dispatched', () => {
      const initial = distributorOnboardingInitialState;
      initial.integrations = mockIntegrations;
      const action = new LoadIntegrationDetailsSuccess(mockIntegrationDetails);
      const newState = distributorOnboardingReducer(initial, action);
    
      expect(newState.integrationDetails).toEqual(mockIntegrationDetails);
      expect(newState.integrations).toEqual(mockIntegrations);
    });
  
    it('should clear the integration details object in state if the LoadIntegrationDetailsFailure action is dispatched', () => {
      const fake = new FakeState();
      fake.integrationDetails = mockIntegrationDetails;
    
      const action = new LoadIntegrationDetailsFailure(null);
      const newState = distributorOnboardingReducer(fake, action);
    
      expect(newState.integrationDetails).toEqual(null);
    });
  });

  it('should clear the state if the ClearCache action is dispatched', () => {
    const fake = new FakeState();
    fake.integrationDetails = mockIntegrationDetails;
    fake.activities = mockActivities;
    fake.integrations = mockIntegrations;
  
    const action = new ClearCache();
    const newState = distributorOnboardingReducer(fake, action);
  
    expect(newState.integrationDetails).toEqual(null);
    expect(newState.activities).toEqual(null);
    expect(newState.integrations).toEqual(null);
  });
});