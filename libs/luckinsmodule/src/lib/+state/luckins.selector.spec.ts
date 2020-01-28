import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';
import { PriceUpdateStatus } from '../models/price-update-status';
import { luckinsQuery } from './luckins.selector';

describe('Luckins Selectors', () => {

  let storeState;
  let createItemPriceUpdates;

  beforeEach(() => {
    createItemPriceUpdates = (price: number, priceEffectiveDate: Date): LuckinsItemPriceUpdate =>
      <any>{
        price: price,
        priceEffectiveDate: priceEffectiveDate
      };

    storeState = {
      luckins: {
        priceUpdates: [createItemPriceUpdates(12, <any>{})],
        priceUpdatesLoaded: true,
        priceUpdateStatus: PriceUpdateStatus.Success
      }
    };
  });

  describe('Luckins Selectors', () => {
    it('getLuckinsPriceUpdates() should return the price updates', () => {
      const result = luckinsQuery.getLuckinsPriceUpdates(storeState);

      expect(result).toEqual([<any>{ price: 12, priceEffectiveDate: <any>{} }]);
    });

    it('getLuckinsPriceUpdatesAvailable() should return true if there are price updates', () => {
      const result = luckinsQuery.getLuckinsPriceUpdatesAvailable(storeState);

      expect(result).toEqual(true);
    });

    it('getDatePriceUpdateAvailable() should return the earliest price effective date for the price update', () => {
      const storeState = {
        luckins: {
          priceUpdates: [createItemPriceUpdates(12, '1/10/2019'), createItemPriceUpdates(12, '2/10/2020')],
          priceUpdatesLoaded: true
        }
      };
      const result = luckinsQuery.getDatePriceUpdateAvailable(storeState);

      expect(result).toEqual(new Date('1/10/2019'));
    });

    it('getIsPriceUpdateSuccess() should return true if the priceUpdateStatus is Success', () => {
      const storeState = {
        luckins: {
          priceUpdateStatus: PriceUpdateStatus.Success
        }
      };
      const result = luckinsQuery.getIsPriceUpdateSuccess(storeState);

      expect(result).toEqual(true);
    });

    it('getIsPriceUpdateFailed() should return true if the priceUpdateStatus is Failed', () => {
      const storeState = {
        luckins: {
          priceUpdateStatus: PriceUpdateStatus.Failed
        }
      };
      const result = luckinsQuery.getIsPriceUpdateFailed(storeState);

      expect(result).toEqual(true);
    });

    it('getIsPriceUpdatePending() should return true if the priceUpdateStatus is Pending', () => {
      const storeState = {
        luckins: {
          priceUpdateStatus: PriceUpdateStatus.Pending
        }
      };
      const result = luckinsQuery.getIsPriceUpdatePending(storeState);

      expect(result).toEqual(true);
    });

    it('getIsPriceUpdateUndefined() should return true if the priceUpdateStatus is Undefined', () => {
      const storeState = {
        luckins: {
          priceUpdateStatus: PriceUpdateStatus.Undefined
        }
      };
      const result = luckinsQuery.getIsPriceUpdateUndefined(storeState);

      expect(result).toEqual(true);
    });
  });
});
