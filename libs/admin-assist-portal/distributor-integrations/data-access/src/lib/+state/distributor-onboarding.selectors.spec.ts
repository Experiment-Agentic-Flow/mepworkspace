import { IntegrationDetails } from '../models/responses/integration-details.model';
import { Integration } from '../models/responses/integration.model';
import { Transition } from '../models/responses/transition.model';
import { Comment } from '../models/responses/comment.model';
import { DistributorOnboardingState } from './distributor-onboarding.reducer';
import { distributorOnboardingQuery } from './distributor-onboarding.selectors';
import { Activity } from '../models/responses/activity.model';

describe('Distributor Onboarding Selectors', () => {
  let storeState: {
    distributorOnboarding: DistributorOnboardingState;
  };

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
    transitions: [] as Array<Transition>,
  } as IntegrationDetails;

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

  let mockActivities = [
    {
      activityId: 'activity-123',
      transitionStatus: 'Completed',
      integrationStatus: 'Active',
      action: 'Integration Completed',
      actionBy: 'Admin User',
      actionDateTimeUtc: '2024-01-01T12:00:00Z',
    } as Activity,
  ] as Array<Activity>;

  beforeEach(() => {
    storeState = {
      distributorOnboarding: {
        integrations: mockIntegrations,
        integrationDetails: mockIntegrationDetails,
        activities: mockActivities,
      },
    };
  });

  describe('getIntegrations()', () => {
    it('should return the integrations array from store', () => {
      const result = distributorOnboardingQuery.getIntegrations(storeState);
      expect(result).toEqual(mockIntegrations);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if integrations is ${value} in store`, () => {
        storeState.distributorOnboarding.integrations = value as any;

        const result = distributorOnboardingQuery.getIntegrations(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getActivities()', () => {
    it('should return the activities array from store', () => {
      const result = distributorOnboardingQuery.getActivities(storeState);
      expect(result).toEqual(mockActivities);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if activities is ${value} in store`, () => {
        storeState.distributorOnboarding.activities = value as any;

        const result = distributorOnboardingQuery.getActivities(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getIntegrationDetails()', () => {
    it('should return the integration details object from store', () => {
      const result = distributorOnboardingQuery.getIntegrationDetails(storeState);
      expect(result).toEqual(mockIntegrationDetails);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if integrationDetails is ${value} in store`, () => {
        storeState.distributorOnboarding.integrationDetails = value as any;

        const result = distributorOnboardingQuery.getIntegrationDetails(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
