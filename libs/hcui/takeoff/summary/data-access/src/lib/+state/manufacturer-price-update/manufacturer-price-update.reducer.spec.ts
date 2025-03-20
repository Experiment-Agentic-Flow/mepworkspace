import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';
import * as fromManufacurerPriceUpdateReducer from './manufacturer-price-update.reducer';

import { ManufacturerPriceUpdateStatus } from '../../models/manufacturer-price-update-status.model';

describe('Manufacturer Price Update Reducer', () => {
  describe('pricing update actions', () => {
    [
      {
        action: ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection({
          manufacturerPriceUpdateId: '1',
        }),
        currentPricingUpdateStatus: { progress: 20, progressText: 'test' },
        newPricingUpdateStatus: { progress: 0, progressText: '' },
      },
      {
        action: ManufacturerPriceUpdateActions.manufacturerPricingUpdate({
          groupId: '1',
          estimateId: '1',
          acceptMockPriceUpdates: false,
        }),
        currentPricingUpdateStatus: { progress: 20, progressText: 'test' },
        newPricingUpdateStatus: { progress: 0, progressText: '' },
      },
      {
        action: ManufacturerPriceUpdateActions.checkingPrices(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 30,
          progressText: ManufacturerPriceUpdateStatus.CheckingPrices,
        },
      },
      {
        action: ManufacturerPriceUpdateActions.retrievingEstimateLineItems(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 50,
          progressText: ManufacturerPriceUpdateStatus.CheckingPrices,
        },
      },
      {
        action: ManufacturerPriceUpdateActions.applyingPrices(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: ManufacturerPriceUpdateStatus.ApplyingPrices,
        },
      },
      {
        action: ManufacturerPriceUpdateActions.pricingUpdateCompleted(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 100,
          progressText: ManufacturerPriceUpdateStatus.PricingUpdateCompleted,
        },
      },
      {
        action: ManufacturerPriceUpdateActions.pricingUpdateFailed(),
        currentPricingUpdateStatus: { progress: 70, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: ManufacturerPriceUpdateStatus.PricingUpdateFailed,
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
        const result = fromManufacurerPriceUpdateReducer.reducer(state, ManufacturerPriceUpdateActions.manufacturerPricingUpdateConnected());

        expect(result.signalRConnected).toBeTrue();
      });

      it('should set the signalRConnected to false when signalR connection is disconnected', () => {
        const state = <any>{ signalrConnected: true };
        const result = fromManufacurerPriceUpdateReducer.reducer(state, ManufacturerPriceUpdateActions.manufacturerPricingUpdateDisconnected());

        expect(result.signalRConnected).toBeFalse();
      });
    });
  });
});
