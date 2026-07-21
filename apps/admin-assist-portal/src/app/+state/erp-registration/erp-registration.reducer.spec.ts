import { DistributorErpRegistration } from '../../models/erp-registration-service/responses/distributor-erp-registration.model';
import { PricingConfiguration } from '../../models/erp-registration-service/responses/pricing-configuration.model';
import {
  LoadDistributorErpRegistration,
  LoadDistributorErpRegistrationFailure,
  LoadDistributorErpRegistrationNotFound,
  LoadDistributorErpRegistrationSuccess,
} from './erp-registration.actions';
import { erpRegistrationInitialState, erpRegistrationReducer, ErpRegistrationState } from './erp-registration.reducer';

describe('ErpRegistrationReducer', () => {
  let mockDistributorErpRegistration = {
    id: '1',
    companyCode: 'COMP123',
    distributorId: 'DIST123',
    pricingConfiguration: {
      priceListId: 'PL1',
      currencyCode: 'USD',
      distributorUrl: 'http://distributor.url',
      erpSystem: 'ERP1',
      pricingEnabled: true,
      pricingErpCode: 'PRC123',
      pricingSource: 'Source1',
    } as PricingConfiguration,
  } as DistributorErpRegistration;

  class FakeState implements ErpRegistrationState {
    distributorErpRegistration: DistributorErpRegistration | null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = erpRegistrationReducer(undefined, action);

    expect(newState).toEqual(erpRegistrationInitialState);
  });

  it('should set the distributorErpRegistration object in state if the LoadDistributorErpRegistrationSuccess action is dispatched', () => {
    const initial = erpRegistrationInitialState;
    const action = new LoadDistributorErpRegistrationSuccess(mockDistributorErpRegistration);
    const newState = erpRegistrationReducer(initial, action);

    expect(newState.distributorErpRegistration).toEqual(mockDistributorErpRegistration);
  });

  it('should clear the distributorErpRegistration object in state if the LoadDistributorErpRegistration action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorErpRegistration = mockDistributorErpRegistration;

    const action = new LoadDistributorErpRegistration(null);
    const newState = erpRegistrationReducer(fake, action);

    expect(newState.distributorErpRegistration).toEqual(null);
  });

  it('should clear the distributorErpRegistration object in state if the LoadDistributorErpRegistrationFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorErpRegistration = mockDistributorErpRegistration;

    const action = new LoadDistributorErpRegistrationFailure(null);
    const newState = erpRegistrationReducer(fake, action);

    expect(newState.distributorErpRegistration).toEqual(null);
  });

  it('should clear the distributorErpRegistration object in state if the LoadDistributorErpRegistrationNotFound action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorErpRegistration = mockDistributorErpRegistration;

    const action = new LoadDistributorErpRegistrationNotFound(null);
    const newState = erpRegistrationReducer(fake, action);

    expect(newState.distributorErpRegistration).toEqual(new DistributorErpRegistration());
  });
});
