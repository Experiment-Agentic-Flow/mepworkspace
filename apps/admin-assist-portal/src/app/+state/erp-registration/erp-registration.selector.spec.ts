import { DistributorErpRegistration } from '../../models/erp-registration-service/responses/distributor-erp-registration.model';
import { PricingConfiguration } from '../../models/erp-registration-service/responses/pricing-configuration.model';
import { ErpRegistrationState } from './erp-registration.reducer';
import { erpRegistrationQuery } from './erp-registration.selector';

describe('ErpRegistrationSelectors', () => {
  let storeState: {
    erpRegistration: ErpRegistrationState;
  };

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

  beforeEach(() => {
    storeState = {
      erpRegistration: <any>{
        distributorErpRegistration: undefined,
      },
    };
  });

  describe('getDistributorErpRegistration()', () => {
    it('should return the distributorErpRegistration object from store', () => {
      storeState.erpRegistration.distributorErpRegistration = mockDistributorErpRegistration;

      const result = erpRegistrationQuery.getDistributorErpRegistration(storeState);
      expect(result).toEqual(mockDistributorErpRegistration);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if distributorErpRegistration is ${value} in store`, () => {
        storeState.erpRegistration.distributorErpRegistration = value;

        const result = erpRegistrationQuery.getDistributorErpRegistration(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
