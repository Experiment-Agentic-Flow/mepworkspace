import { PRICING_UPDATE_KEY, PricingUpdateState } from './pricing-update.reducer';
import { pricingUpdateQuery } from './pricing-update.selectors';

describe('Manufacturer Price Update Selectors', () => {
  let storeState: { [PRICING_UPDATE_KEY]: PricingUpdateState };

  beforeEach(() => {
    storeState = {
      pricingUpdate: {
        pricingUpdateStatus: { progress: 0, progressText: '' },
        signalRConnected: false,
      },
    };
  });

  describe('getPricingUpdateStatus ', () => {
    it('should return pricing update status ', () => {
      const result = pricingUpdateQuery.getPricingUpdateStatus(storeState);

      expect(result).toEqual({ progress: 0, progressText: '' });
    });
  });

  describe('getSignalRConnected ', () => {
    it('should return signalRConnected value', () => {
      const result = pricingUpdateQuery.getSignalRConnected(storeState);

      expect(result).toBeFalse();
    });
  });
});
