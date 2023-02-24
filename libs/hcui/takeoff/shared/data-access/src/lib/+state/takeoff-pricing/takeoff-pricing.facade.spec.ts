import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffPricingFacade } from './takeoff-pricing.facade';
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';

describe('TakeoffPricingFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffPricingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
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
});
