import { Integration } from "../models/responses/integration.model";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { distributorOnboardingQuery } from "./distributor-onboarding.selectors";

describe('Distributor Onboarding Selectors', () => {
  let storeState: {
    distributorOnboarding: DistributorOnboardingState;
  };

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

  beforeEach(() => {
    storeState = {
      distributorOnboarding: {
        integrations: mockIntegrations,
      }
    };
  });

  describe('getIntegrations()', () => {
    it('should return the integrations array from store', () => {
      const result = distributorOnboardingQuery.getIntegrations(storeState);
      expect(result).toEqual(mockIntegrations);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if getIntegrations is ${value} in store`, () => {
        storeState.distributorOnboarding.integrations = value as any;

        const result = distributorOnboardingQuery.getIntegrations(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});