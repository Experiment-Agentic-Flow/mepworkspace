import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { TakeoffPricingFacade } from './takeoff-pricing.facade';
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';
import * as TakeoffPricingActions from './takeoff-pricing.actions';

describe('TakeoffPricingFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffPricingFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffPricingFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffPricing$', () => {
    it('should emit the currently active takeoffs pricing model', () => {
      const pricing = <any>{
        price: 24.77,
        priceQuantity: 1,
        priceTotal: 247.7,
      };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffPricingQuery.getTakeoffPricing, pricing);
      const subject = TestBed.inject(TakeoffPricingFacade);

      const emits = [];
      subject.takeoffPricing$.subscribe((pricing) => emits.push(pricing));

      expect(emits[0]).toEqual(pricing);
    });
  });

  describe('priceUpdated', () => {
    it('should dispatch priceUpdated action', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      subject.priceUpdated(1);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.priceUpdated({ price: 1 }));
    });
  });

  describe('priceCleared', () => {
    it('should dispatch takeoffPriceCleared action', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      subject.priceCleared();

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.priceCleared());
    });
  });

  describe('priceQuantityUpdated', () => {
    it('should dispatch priceQuantityUpdated action', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      subject.priceQuantityUpdated(1);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.priceQuantityUpdated({ priceQuantity: 1 }));
    });
  });

  describe('priceQuantityCleared', () => {
    it('should dispatch priceQuantityCleared action', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      subject.priceQuantityCleared();

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.priceQuantityCleared());
    });
  });
});
