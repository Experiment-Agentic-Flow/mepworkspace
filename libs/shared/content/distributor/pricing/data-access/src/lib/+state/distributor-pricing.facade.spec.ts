import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ReplaySubject } from 'rxjs';
import { DistributorPricingFacade } from './distributor-pricing.facade';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { initialState, DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

describe('DistributorPricingFacade', () => {
  let store: MockStore<DistributorPricingPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorPricingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<DistributorPricingPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('publishDistributors', () => {
    [true, false].forEach((value) => {
      it('should dispatch an action while publishing distributors', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jest.fn().mockName('dispatch');
        const subject = TestBed.inject(DistributorPricingFacade);
        const dummyDistributors = <Distributor[]>[
          {
            distributorId: '1',
          },
        ];
        subject.publishDistributors(dummyDistributors, value);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          DistributorPricingActions.publishDistributors({
            distributors: dummyDistributors,
            includeAlternates: value,
          })
        );
      });
    });
  });

  describe('publishPricingItems', () => {
    it('should dispatch an action to publish item for distributor pricing', () => {
      const pricingItems = <PricingItem[]>[
        {
          identifier: '1',
          itemDescription: 'Description 1',
        },
        {
          identifier: '2',
          itemDescription: 'Description 2',
        },
      ];
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.publishPricingItems('hcui', 'aggregate-id-1', pricingItems);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems },
        })
      );
    });
  });

  describe('pricingRequestId$', () => {
    it('should return a correlation id', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(distributorPricingQuery.getPricingRequestId, 'correlation-id');

      const subject = TestBed.inject(DistributorPricingFacade);

      const emits = [];
      subject.pricingRequestId$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual('correlation-id');
    });
  });

  describe('selectedDistributors$', () => {
    it('should return a selected distributors', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(distributorPricingQuery.getSelectedDistributors, <any>[{ distributorId: '1' }]);

      const subject = TestBed.inject(DistributorPricingFacade);

      const emits = [];
      subject.selectedDistributors$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual([{ distributorId: '1' }]);
    });
  });

  describe('applyPricingItems', () => {
    it('should dispatch an action to apply pricing selections', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.applyPricingSelections();

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorPricingActions.applyPricingSelections());
    });
  });

  describe('selectLowestPrice', () => {
    it('should dispatch an action to select lowest distributor price for each pricing item', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.selectLowestPrice();

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorPricingActions.selectLowestPrice());
    });
  });

  describe('pricingRequestCompleted', () => {
    it('should dispatch a pricing reqest completed action', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.pricingRequestCompleted();

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorPricingActions.pricingRequestCompleted());
    });
  });

  describe('pricingRequestCancelled', () => {
    it('should dispatch a pricing reqest cancelled action', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.pricingRequestCancelled();

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorPricingActions.pricingRequestCancelled());
    });
  });

  describe('isApplyingPrices$', () => {
    it('should return the current state value', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(distributorPricingQuery.getIsApplyingPrices, true);

      const subject = TestBed.inject(DistributorPricingFacade);

      const emits = [];
      subject.isApplyingPrices$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('displayAlternatesItems', () => {
    [true, false].forEach((value) => {
      it('should dispatch an action to display alternate for an item', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jest.fn().mockName('dispatch');

        const subject = TestBed.inject(DistributorPricingFacade);
        subject.displayAlternatesItems(value);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          DistributorPricingActions.displayAlternatesItems({ displayItems: value })
        );
      });
    });
  });
});
