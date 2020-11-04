import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs/internal/observable/of';
import { EMPTY } from 'rxjs';
import { LuckinsState, LuckinsPartialState } from './luckins.reducer';
import { LuckinsFacade } from './luckins.facade';
import { luckinsQuery } from './luckins.selector';
import * as LuckinsActions from './luckins.actions';
import { PriceUpdateStatus } from '../models/price-update-status';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

describe('LuckinsFacade', () => {
  const initialState: LuckinsState = {
    priceUpdatesLoaded: false,
    priceUpdates: [],
    priceUpdateStatus: PriceUpdateStatus.Undefined
  };

  let store: MockStore<LuckinsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsFacade,
        provideMockStore({
          initialState
        })
      ]
    });

    store = TestBed.inject(Store) as MockStore<LuckinsPartialState>;
  });

  it('isPriceUpdatesAvailable$ should return true if the price updates are available', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getLuckinsPriceUpdatesAvailable) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.isPriceUpdatesAvailable$.subscribe(updateAvaiable => {
      emits.push(updateAvaiable);
    });

    expect(emits[0]).toEqual(true);
  });

  it('priceUpdatesResults$ should return the price updates that are available', () => {
    const priceUpdates: LuckinsItemPriceUpdate[] = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getLuckinsPriceUpdates) {
        return of(priceUpdates);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.priceUpdatesResults$.subscribe(result => {
      emits.push(result);
    });

    expect(emits).toEqual([priceUpdates]);
  });

  it('datePriceUpdateAvailable$ should return the price effective date', () => {
    const priceEffectiveDate: Date = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getDatePriceUpdateAvailable) {
        return of(priceEffectiveDate);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.datePriceUpdateAvailable$.subscribe(date => {
      emits.push(date);
    });

    expect(emits[0]).toEqual(priceEffectiveDate);
  });

  it('isPriceUpdateSuccess$ should return true if the price updates returns success', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getIsPriceUpdateSuccess) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.isPriceUpdateSuccess$.subscribe(status => {
      emits.push(status);
    });

    expect(emits[0]).toEqual(true);
  });

  it('isPriceUpdateFailed$ should return true if the price updates returns error', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getIsPriceUpdateFailed) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.isPriceUpdateFailed$.subscribe(status => {
      emits.push(status);
    });

    expect(emits[0]).toEqual(true);
  });

  it('isPriceUpdatePending$ should return true if the price updates is pending', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getIsPriceUpdatePending) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.isPriceUpdatePending$.subscribe(status => {
      emits.push(status);
    });

    expect(emits[0]).toEqual(true);
  });

  it('isPriceUpdateUndefined$ should return true if the price updates is undefined', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === luckinsQuery.getIsPriceUpdateUndefined) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LuckinsFacade(store);

    const emits = [];
    facade.isPriceUpdateUndefined$.subscribe(status => {
      emits.push(status);
    });

    expect(emits[0]).toEqual(true);
  });

  it('checkForPriceUpdate should dispatch a checkForPriceUpdates action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new LuckinsFacade(store);

    facade.checkForPriceUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(LuckinsActions.checkForPriceUpdates());
  });

  it('cancelCheckForPriceUpdate should dispatch a cancelCheckForPriceUpdates action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new LuckinsFacade(store);

    facade.cancelCheckForPriceUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(LuckinsActions.cancelCheckForPriceUpdates());
  });

  it('applyPriceUpdate should dispatch an applyPriceUpdate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new LuckinsFacade(store);

    facade.applyPriceUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(LuckinsActions.applyPriceUpdate());
  });
});
