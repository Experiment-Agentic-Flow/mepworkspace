import * as PricingUpdateActions from './pricing-update.actions';
import * as fromPricingUpdateReducer from './pricing-update.reducer';

import { PricingUpdateStatus } from '../../models/pricing-update-status.model';
import { PricingSource } from '../../models/pricing-source';

describe('Pricing Update Reducer', () => {
  describe('initial state', () => {
    it('should return the initial state when an unknown action is dispatched', () => {
      const action = { type: 'Unknown' } as any;
      const result = fromPricingUpdateReducer.reducer(undefined, action);

      expect(result).toEqual(fromPricingUpdateReducer.initialState);
    });
  });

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
        action: PricingUpdateActions.checkingPrices({ pricingSource: PricingSource.Manufacturer }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 15,
          progressText: PricingUpdateStatus.CheckingPrices,
        },
      },
      {
        action: PricingUpdateActions.applyingPrices({ pricingSource: PricingSource.Manufacturer }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 30,
          progressText: PricingUpdateStatus.ApplyingPrices,
        },
      },
      {
        action: PricingUpdateActions.checkingPrices({ pricingSource: PricingSource.Library }),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 50,
          progressText: PricingUpdateStatus.CheckingPrices,
        },
      },
      {
        action: PricingUpdateActions.applyingPrices({ pricingSource: PricingSource.Library }),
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
        const result = fromPricingUpdateReducer.reducer(state, input.action);

        expect(result.pricingUpdateStatus).toEqual(input.newPricingUpdateStatus);
      });

      it('should set the signalRConnected to true when signalR connection is made', () => {
        const state = <any>{ signalrConnected: false };
        const result = fromPricingUpdateReducer.reducer(state, PricingUpdateActions.pricingUpdateConnected());

        expect(result.signalRConnected).toBeTrue();
      });

      it('should set the signalRConnected to false when signalR connection is disconnected', () => {
        const state = <any>{ signalrConnected: true };
        const result = fromPricingUpdateReducer.reducer(state, PricingUpdateActions.pricingUpdateDisconnected());

        expect(result.signalRConnected).toBeFalse();
      });
    });
  });
});

