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
      providers: [TakeoffPricingFacade, provideMockStore({ }), provideMockActions(() => actions$)],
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
  
  describe('updatePrice', () => {
    it('should dispatch takeoffCountUpdated action when the value is truthy', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = spyOn(storeMock, 'dispatch').and.callThrough();

      subject.updatePrice(1);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.takeoffPriceUpdated({ price: 1 }));
    });

    it('should dispatch takeoffPriceCleared action when the value is falsy', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = spyOn(storeMock, 'dispatch').and.callThrough();

      subject.updatePrice(null);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.takeoffPriceCleared());
    });
  });
  
  describe('updatePriceQuantity', () => {
    it('should dispatch takeoffPriceQuantityUpdated action when the value is truthy', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = spyOn(storeMock, 'dispatch').and.callThrough();

      subject.updatePriceQuantity(1);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.takeoffPriceQuantityUpdated({ priceQuantity: 1 }));
    });

    it('should dispatch takeoffPriceQuantityCleared action when the value is falsy', () => {
      const subject = TestBed.inject(TakeoffPricingFacade);
      const storeMock = TestBed.inject(MockStore);

      const dispatchSpy = spyOn(storeMock, 'dispatch').and.callThrough();

      subject.updatePriceQuantity(null);

      expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPricingActions.takeoffPriceQuantityCleared());
    });
  });
});
