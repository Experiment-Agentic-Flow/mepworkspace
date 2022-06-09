import { luckinsReducer, LuckinsState, reducer, initialState } from './luckins.reducer';
import * as LuckinsActions from './luckins.actions';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';
import { PriceUpdateStatus } from '../models/price-update-status';

describe('Luckins Reducer', () => {
  it('should clear the priceUpdates on checkForPriceUpdates', () => {
    const previousState: LuckinsState = <any>{
      priceUpdates: [<any>{}],
      priceUpdatesLoaded: true,
    };

    const action = LuckinsActions.checkForPriceUpdates();
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdates.length).toBe(0);
    expect(result.priceUpdatesLoaded).toBe(false);
  });

  it('should return the priceUpdates on priceUpdatesLoaded', () => {
    const previousState: LuckinsState = <any>{
      priceUpdates: [],
      priceUpdatesLoaded: false,
    };

    const priceUpdates: LuckinsItemPriceUpdate = <any>{
      price: 12,
    };

    const action = LuckinsActions.priceUpdatesLoaded({ payload: [<any>{ price: 12 }] });
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdates).toEqual([priceUpdates]);
    expect(result.priceUpdates.length).toBe(1);
    expect(result.priceUpdatesLoaded).toBe(true);
  });

  it('should set priceUpdateStatus with PriceUpdateStatus.Pending on applyPriceUpdate', () => {
    const previousState: LuckinsState = <any>{
      priceUpdatesStatus: PriceUpdateStatus.Undefined,
    };

    const action = LuckinsActions.applyPriceUpdate();
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdateStatus).toEqual(PriceUpdateStatus.Pending);
  });

  it('should set priceUpdateStatus with PriceUpdateStatus.Success on applyPriceUpdateSuccess', () => {
    const previousState: LuckinsState = <any>{
      priceUpdatesStatus: PriceUpdateStatus.Pending,
    };

    const action = LuckinsActions.applyPriceUpdateSuccess();
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdateStatus).toEqual(PriceUpdateStatus.Success);
  });

  it('should set priceUpdateStatus with PriceUpdateStatus.Failed on applyPriceUpdateFailed', () => {
    const previousState: LuckinsState = <any>{
      priceUpdatesStatus: PriceUpdateStatus.Undefined,
    };

    const action = LuckinsActions.applyPriceUpdateFailed();
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdateStatus).toEqual(PriceUpdateStatus.Failed);
  });

  it('should set priceUpdateStatus with PriceUpdateStatus.Undefined on cancelCheckForPriceUpdates', () => {
    const previousState: LuckinsState = <any>{
      priceUpdatesStatus: PriceUpdateStatus.Success,
    };

    const action = LuckinsActions.cancelCheckForPriceUpdates();
    const result: LuckinsState = luckinsReducer(previousState, action);

    expect(result.priceUpdateStatus).toEqual(PriceUpdateStatus.Undefined);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
