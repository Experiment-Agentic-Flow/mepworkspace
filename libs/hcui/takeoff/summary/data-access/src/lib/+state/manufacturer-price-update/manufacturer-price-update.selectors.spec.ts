import { MANUFACTURER_PRICE_UPDATE_KEY, ManufacturerPriceUpdateState } from './manufacturer-price-update.reducer';
import { manufacturerPriceUpdateQuery } from './manufacturer-price-update.selectors';

describe('Manufacturer Price Update Selectors', () => {
  let storeState: { [MANUFACTURER_PRICE_UPDATE_KEY]: ManufacturerPriceUpdateState };

  beforeEach(() => {
    storeState = {
      manufacturerPriceUpdate: {
        pricingUpdateStatus: { progress: 0, progressText: '' },
        signalRConnected: false,
      },
    };
  });

  describe('getPricingUpdateStatus ', () => {
    it('should return pricing update status ', () => {
      const result = manufacturerPriceUpdateQuery.getPricingUpdateStatus(storeState);

      expect(result).toEqual({ progress: 0, progressText: '' });
    });
  });

  describe('getSignalRConnected ', () => {
    it('should return signalRConnected value', () => {
      const result = manufacturerPriceUpdateQuery.getSignalRConnected(storeState);

      expect(result).toBeFalse();
    });
  });
});
