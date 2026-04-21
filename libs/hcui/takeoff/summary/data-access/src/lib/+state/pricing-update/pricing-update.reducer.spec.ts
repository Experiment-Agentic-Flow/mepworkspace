import * as PricingUpdateActions from './pricing-update.actions';
import * as fromManufacurerPriceUpdateReducer from './pricing-update.reducer';

import { PricingUpdateStatus } from '../../models/pricing-update-status.model';

describe('Pricing Update Reducer', () => {
  describe('pricing update actions', () => {
    [
      {
        action: PricingUpdateActions.createPricingUpdateConnection({
          pricingUpdateId: '1',
        }),
        currentPricingUpdateStatus: { progress: 20, progressText: 'test' },
        newPricingUpdateStatus: { progress: 0, progressText: '' },
      },
      {
        action: PricingUpdateActions.applyPricingUpdates({ pricingUpdateId: '1', estimateId: 'estimate-id' }),
        currentPricingUpdateStatus: { progress: 50, progressText: 'Failed' },
        newPricingUpdateStatus: {
          progress: 0,
          progressText: '',
        },
      },
      {
        action: PricingUpdateActions.checkingPrices({ pricingSource: 'Manufacturer' }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 15,
          progressText: PricingUpdateStatus.CheckingPrices,
        },
      },
      {
        action: PricingUpdateActions.applyingPrices({ pricingSource: 'Manufacturer' }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 30,
          progressText: PricingUpdateStatus.ApplyingPrices,
        },
      },
      {
        action: PricingUpdateActions.checkingPrices({ pricingSource: 'ItemLibrary' }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 50,
          progressText: PricingUpdateStatus.CheckingPrices,
        },
      },
      {
        action: PricingUpdateActions.applyingPrices({ pricingSource: 'ItemLibrary' }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: PricingUpdateStatus.ApplyingPrices,
        },
      },
      {
        action: PricingUpdateActions.pricingUpdateCompleted(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 100,
          progressText: PricingUpdateStatus.PricingUpdateCompleted,
        },
      },
      {
        action: PricingUpdateActions.pricingUpdateFailed(),
        currentPricingUpdateStatus: { progress: 70, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: PricingUpdateStatus.PricingUpdateFailed,
        },
      },
    ].forEach((input) => {
      it(`should set the pricingUpdateStatus to progress: ${input.newPricingUpdateStatus.progress} and progressText: ${input.newPricingUpdateStatus.progressText}`, () => {
        const state = <any>{ pricingUpdateStatus: input.currentPricingUpdateStatus };
        const result = fromManufacurerPriceUpdateReducer.reducer(state, input.action);

        expect(result.pricingUpdateStatus).toEqual(input.newPricingUpdateStatus);
      });

      it('should set the signalRConnected to true when signalR connection is made', () => {
        const state = <any>{ signalrConnected: false };
        const result = fromManufacurerPriceUpdateReducer.reducer(state, PricingUpdateActions.pricingUpdateConnected());

        expect(result.signalRConnected).toBeTrue();
      });

      it('should set the signalRConnected to false when signalR connection is disconnected', () => {
        const state = <any>{ signalrConnected: true };
        const result = fromManufacurerPriceUpdateReducer.reducer(state, PricingUpdateActions.pricingUpdateDisconnected());

        expect(result.signalRConnected).toBeFalse();
      });
    });
  });
});
